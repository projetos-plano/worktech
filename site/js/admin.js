/* WorkTech | página do moderador (acesso restrito)
   - Login com e-mail e senha do Firebase Authentication (a senha NÃO fica no código).
   - Até 4 aparelhos ao mesmo tempo com a moderação aberta; o quinto espera.
     Se um aparelho for fechado sem "Sair", a vaga dele fica livre depois de 2 minutos.
   - Não há e-mail nem senha neste arquivo: moderador é quem tem o documento moderadores/{uid}
     no Firestore, e as regras do servidor conferem isso. */
(function () {
  "use strict";
  const EXPIRA = 120000, PULSO = 45000, MAX_APARELHOS = 4;
  const msgLogin = $("#adm-msg");
  let fb, auth, db, sessaoId = "", pulso = 0, pararSessao = null, ouvintes = [];
  let participantes = [], sorteados = [], bilhetes = [], verTel = false;

  const dois = (n) => String(n).padStart(2, "0");
  const hora = (ms) => { const d = new Date(ms); return dois(d.getHours()) + ":" + dois(d.getMinutes()); };
  const ms = (t) => (t && t.toMillis ? t.toMillis() : Number(t) || 0);
  const telFormatado = (d) => d ? "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + " " + d.slice(-4) : "";
  function avisar(el, texto, tipo) { el.className = "msg" + (tipo ? " " + tipo : ""); el.textContent = texto; }

  // botão que pede um segundo toque para confirmar (sem janelas do navegador)
  function confirmar(botao, texto, acao) {
    const original = botao.textContent;
    botao.addEventListener("click", () => {
      if (!botao.classList.contains("perigo")) {
        botao.classList.add("perigo"); botao.textContent = texto;
        setTimeout(() => { botao.classList.remove("perigo"); botao.textContent = original; }, 4000);
        return;
      }
      botao.classList.remove("perigo"); botao.textContent = original;
      acao();
    });
  }

  /* ---------- telas ---------- */
  function telaLogin(texto, tipo) {
    $("#adm-login").classList.remove("oculto"); $("#adm-painel").classList.add("oculto"); $("#adm-quem").classList.add("oculto");
    if (texto) avisar(msgLogin, texto, tipo);
  }
  function telaPainel() {
    // o e-mail de quem entrou não aparece na tela
    $("#adm-login").classList.add("oculto"); $("#adm-painel").classList.remove("oculto"); $("#adm-quem").classList.remove("oculto");
  }
  $$("[data-aba]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-aba]").forEach((x) => { x.setAttribute("aria-selected", x === b ? "true" : "false"); $("#" + x.dataset.aba).hidden = x !== b; });
  }));

  /* ---------- até 4 aparelhos ao mesmo tempo ----------
     admin/sessao guarda um mapa "aparelhos": cada aparelho mexe só no próprio espaço,
     então os aparelhos abertos não apagam um ao outro. */
  function novoIdSessao() {
    let s = sessionStorage.getItem("wt_sessao_mod");
    if (!s) { s = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); sessionStorage.setItem("wt_sessao_mod", s); }
    return s;
  }
  const refSessao = () => db.collection("admin").doc("sessao");
  const apagar = () => firebase.firestore.FieldValue.delete();
  async function ocuparSessao() {
    const ref = refSessao(), doc = await ref.get();
    const todos = (doc.exists && doc.data().aparelhos) || {};
    const vivos = Object.keys(todos).filter((k) => k !== sessaoId && Date.now() - ms(todos[k].visto) <= EXPIRA);
    if (vivos.length >= MAX_APARELHOS) throw Object.assign(new Error("ocupado"), { lista: vivos.map((k) => todos[k]) });
    const aparelho = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "celular" : "computador";
    const mudar = {};
    mudar[sessaoId] = { aparelho: aparelho, desde: todos[sessaoId] ? todos[sessaoId].desde : Nuvem.agora(), visto: Nuvem.agora() };
    Object.keys(todos).forEach((k) => { if (k !== sessaoId && vivos.indexOf(k) < 0) mudar[k] = apagar(); }); // tira quem expirou
    await ref.set({ aparelhos: mudar }, { merge: true });
    pulso = setInterval(() => { const v = {}; v[sessaoId] = { visto: Nuvem.agora() }; ref.set({ aparelhos: v }, { merge: true }).catch(() => {}); }, PULSO);
    // se este aparelho ficar sem sinal e outro ocupar a vaga, este sai
    pararSessao = ref.onSnapshot((d) => {
      const a = d.exists ? d.data().aparelhos : null;
      if (!a || !a[sessaoId]) encerrar("Este aparelho ficou mais de 2 minutos sem sinal e a vaga foi usada por outro. Entre de novo.");
    }, () => {});
  }
  async function liberarSessao() {
    clearInterval(pulso);
    if (pararSessao) { pararSessao(); pararSessao = null; }
    try { const v = {}; v[sessaoId] = apagar(); await refSessao().set({ aparelhos: v }, { merge: true }); }
    catch (e) { /* sem conexão: a vaga fica livre sozinha em 2 minutos */ }
  }
  async function encerrar(texto) {
    clearInterval(pulso);
    if (pararSessao) { pararSessao(); pararSessao = null; }
    ouvintes.forEach((f) => f()); ouvintes = [];
    try { await auth.signOut(); } catch (e) {}
    telaLogin(texto, texto ? "erro" : "");
  }

  /* ---------- login ---------- */
  $("#adm-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("#adm-mail").value.trim().toLowerCase(), senha = $("#adm-senha").value;
    if (!email || !senha) { avisar(msgLogin, "Preencha email e senha.", "erro"); return; }
    avisar(msgLogin, "Entrando…");
    try {
      await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
      await auth.signInWithEmailAndPassword(email, senha);
      $("#adm-senha").value = "";
    } catch (err) {
      avisar(msgLogin, erroAuth(err, "Email ou senha incorretos."), "erro");
    }
  });

  // mensagens claras para cada erro do Firebase Authentication
  function erroAuth(err, padrao) {
    const c = (err && err.code) || "";
    if (/operation-not-allowed|admin-restricted/.test(c)) return "O login por email e senha não está ativado no Firebase. No console: Authentication > Método de login > Email/senha > Ativar.";
    if (/email-already-in-use/.test(c)) return "Este email já tem uma senha cadastrada. Use Entrar, ou Esqueci a senha.";
    if (/weak-password/.test(c)) return "Senha fraca. Use pelo menos 8 caracteres, com letras e números.";
    if (/too-many/.test(c)) return "Muitas tentativas. Espere alguns minutos e tente de novo.";
    if (/network/.test(c)) return "Sem conexão com a internet.";
    if (/invalid-email/.test(c)) return "Email inválido.";
    return padrao;
  }
  // só a pessoa que sabe o e-mail da moderação recebe o link (o e-mail não fica no código)
  $("#adm-esqueci").addEventListener("click", async () => {
    const email = $("#adm-mail").value.trim().toLowerCase();
    if (!email) { avisar(msgLogin, "Digite o email da moderação acima e toque de novo em Esqueci a senha.", "erro"); return; }
    try { await auth.sendPasswordResetEmail(email); } catch (err) { if (/network|too-many/.test((err && err.code) || "")) { avisar(msgLogin, erroAuth(err, "Não foi possível enviar o link agora."), "erro"); return; } }
    avisar(msgLogin, "Se este email for da moderação, chega nele um link para criar uma nova senha. Confira também o spam.", "ok");
  });
  let soManual = false;
  $("#adm-sair").addEventListener("click", async () => {
    if (soManual) { soManual = false; telaLogin(); avisar(msgLogin, ""); return; }
    await liberarSessao(); await encerrar(""); avisar(msgLogin, "Você saiu. A vaga deste aparelho está livre.", "ok");
  });

  async function aoEntrar(user) {
    if (!user || user.isAnonymous) { telaLogin(); return; }
    // moderador é quem tem o documento moderadores/{uid} no Firestore
    let ehModerador = false, negadoRegra = false;
    try { ehModerador = (await db.collection("moderadores").doc(user.uid).get()).exists; } catch (e) { negadoRegra = Nuvem.negado(e); }
    if (!ehModerador) {
      const uid = user.uid;
      await encerrar("Este email não tem acesso à moderação.");
      const dica = document.createElement("small"); dica.className = "uid-dica";
      dica.textContent = "Se você é o moderador, crie no Firestore o documento moderadores/" + uid + (negadoRegra ? " e publique as regras novas" : "") + ".";
      msgLogin.appendChild(dica);
      return;
    }
    sessaoId = novoIdSessao();
    try { await ocuparSessao(); }
    catch (err) {
      if (err.message === "ocupado") {
        try { await auth.signOut(); } catch (e) {}
        const quais = err.lista.map((x) => "um " + (x.aparelho || "aparelho") + (ms(x.desde) ? " desde " + hora(ms(x.desde)) : "")).join(" e ");
        telaLogin("A moderação já está aberta em " + MAX_APARELHOS + " aparelhos (" + quais + "). Saia em um deles primeiro. Se algum foi fechado sem sair, a vaga fica livre em até 2 minutos.", "erro");
      } else telaLogin("Não foi possível abrir a moderação. Confira se as regras do Firestore foram publicadas.", "erro");
      return;
    }
    telaPainel();
    ouvir();
  }
  window.addEventListener("pagehide", () => { if (sessaoId && auth && auth.currentUser && !auth.currentUser.isAnonymous) liberarSessao(); });

  /* ---------- dados ao vivo ---------- */
  function ouvir() {
    ouvintes.push(db.collection("participantes").onSnapshot((s) => { participantes = s.docs.map((d) => Object.assign({ id: d.id }, d.data())); desenharSorteio(); }, () => {}));
    ouvintes.push(db.collection("sorteados").orderBy("ordem").onSnapshot((s) => { sorteados = s.docs.map((d) => Object.assign({ id: d.id }, d.data())); desenharSorteio(); }, () => {}));
    ouvintes.push(db.collection("depoimentos").onSnapshot((s) => { bilhetes = s.docs.map((d) => Object.assign({ id: d.id }, d.data())).sort((a, b) => a.id < b.id ? -1 : 1); desenharParede(); }, () => {}));
    ouvintes.push(Nuvem.config(db, (c) => {
      $("#c-parede").checked = c.paredeAberta; $("#c-inscricoes").checked = c.inscricoesAbertas;
      $("#c-montagem").checked = c.montagemVisivel; $("#c-perguntas").checked = c.perguntasVisiveis;
      $("#c-liberado").checked = c.siteLiberado;
      $("#c-recarregar").checked = c.botaoRecarregar;
      $("#c-modelo").value = c.modeloPassaporte === "circuitos" ? "circuitos" : "normal";
      $("#c-prev-estandes").checked = c.previaEstandes; $("#c-prev-passaporte").checked = c.previaPassaporte; $("#c-prev-apresentacao").checked = c.previaApresentacao;
      $$("[data-mg]").forEach((x) => { x.checked = (c.minigames || {})[x.dataset.mg] !== false; });
      const sit = $("#l-situacao");
      sit.className = "situacao-site " + (c.siteLiberado ? "aberto" : "fechado");
      sit.textContent = c.siteLiberado ? "Site liberado" : "Site fechado (tela Em breve)";
      if (document.activeElement !== $("#c-dia")) {
        const d = c.dia === 0 ? 0 : Number(c.dia) || Number(WT.evento.data.split("-")[2]);
        $("#c-dia").value = d === 0 ? "00" : d;
      }
    }));
  }

  /* ---------- sorteio ---------- */
  function aptos() {
    const jaUid = new Set(sorteados.map((s) => s.participante));
    const jaTel = new Set(participantes.filter((p) => jaUid.has(p.id)).map((p) => p.telefone));
    const vistos = new Set();
    return participantes.slice().sort((a, b) => ms(a.criado) - ms(b.criado)).filter((p) => {
      if (jaUid.has(p.id) || jaTel.has(p.telefone) || vistos.has(p.telefone)) return false;
      vistos.add(p.telefone); return true;
    });
  }
  const telCelula = (t) => verTel ? esc(telFormatado(t)) : '<span class="tel-oculto">•••• ' + esc(String(t || "").slice(-2)) + "</span>";
  function desenharSorteio() {
    const ap = aptos(), porId = {};
    participantes.forEach((p) => { porId[p.id] = p; });
    const repetidos = {};
    participantes.forEach((p) => { repetidos[p.telefone] = (repetidos[p.telefone] || 0) + 1; });
    const jaUid = new Set(sorteados.map((s) => s.participante));
    $("#n-inscritos").textContent = participantes.length;
    $("#n-sorteados").textContent = sorteados.length;
    $("#n-aptos").textContent = ap.length;
    $("#t-sorteados").innerHTML = sorteados.length ? sorteados.map((s) => {
      const p = porId[s.participante];
      return "<tr><td><b>" + Number(s.ordem) + "º</b></td><td>" + esc(p ? p.nome : s.nome) + "</td><td>" + esc(s.turma) + "</td><td>" + (p ? telCelula(p.telefone) : "inscrição removida") + "</td></tr>";
    }).join("") : '<tr><td colspan="4" class="sub">Ninguém sorteado ainda.</td></tr>';
    $("#t-inscritos").innerHTML = participantes.length ? participantes.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map((p) =>
      "<tr><td>" + esc(p.nome) + "</td><td>" + esc(p.turma) + "</td><td>" + telCelula(p.telefone) + "</td><td>" +
      (jaUid.has(p.id) ? '<span class="tag ok">Sorteado</span>' : repetidos[p.telefone] > 1 ? '<span class="tag alerta">Telefone repetido</span>' : '<span class="tag">Inscrito</span>') +
      '</td><td><button class="botao contorno mini" type="button" data-remover="' + esc(p.id) + '">Remover</button></td></tr>').join("")
      : '<tr><td colspan="5" class="sub">Nenhuma inscrição ainda.</td></tr>';
  }
  let sorteando = false;
  $("#s-sortear").addEventListener("click", async () => {
    if (sorteando) return;
    const lista = aptos(), alvo = $("#s-nome"), det = $("#s-detalhe"), m = $("#s-msg");
    if (!lista.length) { alvo.textContent = participantes.length ? "Todos já foram sorteados" : "Nenhuma inscrição"; det.textContent = ""; return; }
    sorteando = true; avisar(m, ""); det.textContent = "";
    const telao = db.collection("telao").doc("sorteio");
    telao.set({ estado: "girando", quando: Nuvem.agora() }).catch(() => {}); // o telão começa a girar
    const escolhido = lista[aleatorio(lista.length)];
    const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (let v = calma ? 0 : 22; v > 0; v--) { alvo.textContent = lista[aleatorio(lista.length)].nome; await new Promise((r) => setTimeout(r, 50 + (22 - v) * 7)); }
    alvo.textContent = escolhido.nome;
    det.textContent = escolhido.turma;
    const ordem = sorteados.reduce((mx, s) => Math.max(mx, Number(s.ordem) || 0), 0) + 1;
    try {
      await db.collection("sorteados").doc(String(ordem).padStart(4, "0")).set({ nome: escolhido.nome, turma: escolhido.turma, ordem: ordem, participante: escolhido.id, criado: Nuvem.agora() });
      // o telão revela nome completo e curso (o telefone nunca vai para lá)
      telao.set({ estado: "revelado", nome: escolhido.nome, turma: escolhido.turma, ordem: ordem, quando: Nuvem.agora() }).catch(() => {});
      avisar(m, ordem + "º sorteado registrado. O telão revela em alguns segundos e a página já mostra para todos.", "ok");
    } catch (err) { avisar(m, "Não foi possível registrar o sorteio. Confira a conexão.", "erro"); telao.set({ estado: "aguardando", quando: Nuvem.agora() }).catch(() => {}); }
    sorteando = false;
  });
  $("#s-ver-tel").addEventListener("click", () => { verTel = !verTel; $("#s-ver-tel").textContent = verTel ? "Esconder telefones" : "Mostrar telefones"; desenharSorteio(); });
  $("#s-copiar").addEventListener("click", async () => {
    const linhas = ["Nome;Curso;Telefone;Sorteado"].concat(participantes.map((p) => [p.nome, p.turma, telFormatado(p.telefone), sorteados.some((s) => s.participante === p.id) ? "sim" : "não"].join(";")));
    try { await navigator.clipboard.writeText(linhas.join("\n")); avisar($("#s-msg"), "Lista copiada. Cole numa planilha.", "ok"); }
    catch (e) { avisar($("#s-msg"), "Não foi possível copiar neste navegador.", "erro"); }
  });
  $("#t-inscritos").addEventListener("click", (e) => {
    const b = e.target.closest("[data-remover]");
    if (!b) return;
    if (!b.classList.contains("perigo")) { b.classList.add("perigo"); b.textContent = "Confirmar"; setTimeout(() => { if (b.isConnected) { b.classList.remove("perigo"); b.textContent = "Remover"; } }, 4000); return; }
    db.collection("participantes").doc(b.dataset.remover).delete().catch(() => avisar($("#s-msg"), "Não foi possível remover.", "erro"));
  });
  async function apagarTudo(colecao, docs) {
    for (let i = 0; i < docs.length; i += 400) {
      const lote = db.batch();
      docs.slice(i, i + 400).forEach((d) => lote.delete(db.collection(colecao).doc(d.id)));
      await lote.commit();
    }
  }
  confirmar($("#s-limpar"), "Toque de novo para apagar o resultado", () => apagarTudo("sorteados", sorteados).then(() => {
    db.collection("telao").doc("sorteio").set({ estado: "aguardando", quando: Nuvem.agora() }).catch(() => {}); $("#s-nome").textContent = "Pronto para sortear"; $("#s-detalhe").textContent = ""; avisar($("#s-msg"), "Resultado apagado. Todos os inscritos podem ser sorteados de novo.", "ok"); }).catch(() => avisar($("#s-msg"), "Não foi possível apagar.", "erro")));
  confirmar($("#s-apagar-todos"), "Toque de novo para apagar todas as inscrições", () => apagarTudo("participantes", participantes).then(() => avisar($("#s-msg"), "Inscrições apagadas, junto com os telefones.", "ok")).catch(() => avisar($("#s-msg"), "Não foi possível apagar.", "erro")));

  /* ---------- parede ---------- */
  function desenharParede() {
    $("#lista-bilhetes").innerHTML = bilhetes.length ? bilhetes.map((b) =>
      '<div class="bilhete-adm' + (b.visivel ? "" : " escondido") + '"><div><p>' + esc(b.texto) + "</p><small>" + esc([b.nome, b.turma].filter(Boolean).join(" · ")) +
      " · " + (b.visivel ? '<span class="tag ok">Na parede</span>' : '<span class="tag alerta">Escondido</span>') + (b.denuncias ? " · " + Number(b.denuncias) + " denúncia(s)" : "") +
      '</small></div><div class="botoes"><button class="botao contorno mini" type="button" data-alternar="' + esc(b.id) + '">' + (b.visivel ? "Esconder" : "Mostrar") +
      '</button><button class="botao contorno mini" type="button" data-excluir="' + esc(b.id) + '">Excluir</button></div></div>').join("")
      : '<p class="sub">Nenhum bilhete ainda.</p>';
  }
  $("#lista-bilhetes").addEventListener("click", (e) => {
    const alt = e.target.closest("[data-alternar]"), exc = e.target.closest("[data-excluir]");
    if (alt) {
      const b = bilhetes.find((x) => x.id === alt.dataset.alternar);
      // mostrar de novo zera as denúncias, para não sumir na próxima
      db.collection("depoimentos").doc(b.id).update(b.visivel ? { visivel: false } : { visivel: true, denuncias: 0 }).catch(() => {});
    }
    if (exc) {
      if (!exc.classList.contains("perigo")) { exc.classList.add("perigo"); exc.textContent = "Confirmar"; setTimeout(() => { if (exc.isConnected) { exc.classList.remove("perigo"); exc.textContent = "Excluir"; } }, 4000); return; }
      db.collection("depoimentos").doc(exc.dataset.excluir).delete().catch(() => {});
    }
  });

  /* ---------- configurações ---------- */
  function salvarConfig() {
    const texto = $("#c-dia").value.trim();
    const dia = Number(texto);
    if (!/^[0-9]{1,2}$/.test(texto) || !(dia === 0 || (dia >= 1 && dia <= 31))) { avisar($("#c-msg"), "Use 00 (data a definir) ou um dia de 1 a 31.", "erro"); return; }
    const dados = {
      paredeAberta: $("#c-parede").checked, inscricoesAbertas: $("#c-inscricoes").checked,
      montagemVisivel: $("#c-montagem").checked, perguntasVisiveis: $("#c-perguntas").checked, dia: dia,
      siteLiberado: $("#c-liberado").checked,
      botaoRecarregar: $("#c-recarregar").checked,
      modeloPassaporte: $("#c-modelo").value === "circuitos" ? "circuitos" : "normal",
      previaEstandes: $("#c-prev-estandes").checked, previaPassaporte: $("#c-prev-passaporte").checked, previaApresentacao: $("#c-prev-apresentacao").checked,
      minigames: Object.fromEntries($$("[data-mg]").map((x) => [x.dataset.mg, x.checked]))
    };
    const ref = db.collection("config").doc("site");
    // se as regras publicadas ainda não conhecem o modelo do passaporte, salva o resto sem ele
    ref.set(dados).catch((erro) => {
      const semModelo = Object.assign({}, dados); delete semModelo.modeloPassaporte;
      return ref.set(semModelo).then(() => { if (dados.modeloPassaporte === "circuitos") throw erro; });
    }).then(() => { avisar($("#c-msg"), "Salvo. Já vale para todos (quem estiver com a página aberta vê ao recarregar).", "ok"); avisar($("#l-msg"), "Salvo.", "ok"); avisar($("#mg-msg"), "Salvo. Já vale para todos.", "ok"); })
      .catch(() => { ["#c-msg", "#l-msg", "#mg-msg"].forEach((id) => avisar($(id), "Não foi possível salvar. Confira se as regras novas foram publicadas.", "erro")); });
  }
  $("#c-liberado").addEventListener("change", salvarConfig);
  ["#c-recarregar", "#c-prev-estandes", "#c-prev-apresentacao", "#c-prev-passaporte"].forEach((id) => $(id).addEventListener("change", salvarConfig));
  $$("[data-mg]").forEach((x) => x.addEventListener("change", salvarConfig));
  // prévia: este navegador vê o site completo mesmo fechado
  try { $("#l-previa").checked = localStorage.getItem("wt_previa") === "1"; } catch (e) {}
  $("#l-previa").addEventListener("change", () => {
    try { if ($("#l-previa").checked) localStorage.setItem("wt_previa", "1"); else localStorage.removeItem("wt_previa"); } catch (e) {}
    avisar($("#l-msg"), $("#l-previa").checked ? "Este navegador vai ver o site completo, mesmo fechado." : "Este navegador volta a ver o que todos veem.", "ok");
  });
  ["#c-parede", "#c-inscricoes", "#c-montagem", "#c-perguntas", "#c-modelo"].forEach((id) => $(id).addEventListener("change", salvarConfig));
  $("#c-dia-salvar").addEventListener("click", salvarConfig);

  /* ---------- sorteio manual (sem internet, só neste aparelho) ---------- */
  const campoNomes = $("#sort-nomes");
  campoNomes.value = ler("sorteio_nomes", "");
  let jaSorteados = ler("sorteio_feitos", []);
  if (!Array.isArray(jaSorteados)) jaSorteados = [];
  const nomesLista = () => Array.from(new Set(campoNomes.value.split("\n").map((n) => n.trim()).filter(Boolean)));
  const disponiveis = () => nomesLista().filter((n) => !jaSorteados.includes(n));
  function atualizarManual() {
    const total = nomesLista().length;
    $("#sort-conta").textContent = total ? total + " nomes na lista · " + disponiveis().length + " podem ser sorteados" : "Cole ou digite os nomes acima.";
    $("#sort-hist").innerHTML = jaSorteados.length ? jaSorteados.map((n, i) => "<span>" + (i + 1) + "º " + esc(n) + "</span>").join("") : '<span class="aviso" style="background:none;padding:0">Ninguém ainda.</span>';
  }
  campoNomes.addEventListener("input", () => { guardar("sorteio_nomes", campoNomes.value); atualizarManual(); });
  let girando = false;
  $("#sort-ir").addEventListener("click", () => {
    if (girando) return;
    const lista = disponiveis(), alvo = $("#sort-nome");
    if (!lista.length) { alvo.textContent = nomesLista().length ? "Todos já foram sorteados" : "Lista vazia"; return; }
    girando = true;
    const escolhido = lista[aleatorio(lista.length)];
    let voltas = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 18;
    const girar = () => {
      if (voltas-- > 0) { alvo.textContent = lista[aleatorio(lista.length)]; setTimeout(girar, 60 + (18 - voltas) * 6); return; }
      alvo.textContent = escolhido; jaSorteados.push(escolhido); guardar("sorteio_feitos", jaSorteados); atualizarManual(); girando = false;
    };
    girar();
  });
  $("#sort-limpar").addEventListener("click", () => { jaSorteados = []; guardar("sorteio_feitos", []); $("#sort-nome").textContent = "Pronto para sortear"; atualizarManual(); });
  atualizarManual();

  // sorteio manual sem login: mostra só essa aba
  $("#adm-so-manual").addEventListener("click", () => {
    soManual = true;
    telaPainel("sorteio manual");
    $("#adm-sair").textContent = "Voltar";
    $$("[data-aba]").forEach((b) => { b.hidden = b.dataset.aba !== "a-manual"; });
    $('[data-aba="a-manual"]').click();
  });
  const sairOriginal = () => { $("#adm-sair").textContent = "Sair"; $$("[data-aba]").forEach((b) => { b.hidden = false; }); };
  $("#adm-sair").addEventListener("click", sairOriginal);

  /* ---------- início ---------- */
  try {
    fb = Nuvem.app(); auth = fb.auth(); db = fb.firestore();
    auth.onAuthStateChanged(aoEntrar);
  } catch (e) {
    telaLogin("Sem conexão com o Firebase. O sorteio manual funciona sem internet.", "erro");
  }
})();
