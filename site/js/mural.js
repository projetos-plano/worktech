/* WorkTech | Parede de depoimentos compartilhada (Firebase Firestore)
   Com Firebase: os bilhetes ficam no banco e aparecem para todos, ao vivo.
   Sem Firebase (sem internet ou sem configuração): funciona só neste aparelho.
   O filtro de palavras roda aqui (aviso na hora) e nas regras do servidor (garantia). */
(function () {
  "use strict";
  const LIMITE_VISIVEIS = 60, INTERVALO = 30000, DENUNCIAS_PARA_ESCONDER = 3;
  const mural = $("#mural"), form = $("#form-bilhete"), status = $("#status-parede"), msg = $("#msg-bilhete");
  let modo = "local", db = null, uid = null, lista = [];
  let denunciados = ler("denunciados", []);
  if (!Array.isArray(denunciados)) denunciados = [];

  /* ---------- campo Turma com os cursos ---------- */
  $("#bil-turma").innerHTML = '<option value="">Escolha o seu curso</option>' + WT.turmasParede.map((g) =>
    '<optgroup label="' + esc(g.grupo) + '">' + g.cursos.map((c) => '<option value="' + esc(c) + '">' + esc(c) + "</option>").join("") + "</optgroup>").join("");

  function avisar(texto, tipo) { msg.className = "msg" + (tipo ? " " + tipo : ""); msg.textContent = texto; }
  function mostrarStatus(texto, ok) { status.textContent = texto; status.classList.toggle("ok", !!ok); }

  /* ---------- desenho da parede ---------- */
  function desenhar() {
    if (!lista.length) { mural.innerHTML = '<div class="vazio-mural" style="grid-column:1/-1">A parede está vazia. O primeiro bilhete pode ser o seu.</div>'; return; }
    mural.innerHTML = lista.map((b) => {
      const assinatura = [b.nome, b.turma].filter(Boolean).join(" · ") || "Visitante do WorkTech";
      const acao = modo === "nuvem"
        ? (denunciados.includes(b.id) ? '<span class="denunciado">Denunciado</span>' : '<button type="button" class="denunciar" data-denunciar="' + esc(b.id) + '">Denunciar</button>')
        : '<button type="button" class="apagar" data-apagar="' + esc(b.id) + '" aria-label="Apagar bilhete">×</button>';
      return '<article class="bilhete"><p>' + esc(b.texto) + '</p><footer><small>' + esc(assinatura) + "</small>" + acao + "</footer></article>";
    }).join("");
  }

  /* ---------- modo local (sem Firebase) ---------- */
  function iniciarLocal(motivo) {
    modo = "local";
    const salvos = ler("bilhetes", []);
    // converte o formato antigo ({t, n, tu}) para o novo
    lista = (Array.isArray(salvos) ? salvos : []).map((b, i) => ({ id: b.id || "l" + i, texto: b.texto || b.t || "", nome: b.nome || b.n || "", turma: b.turma || "" })).filter((b) => b.texto);
    mostrarStatus(motivo + " Os bilhetes ficam só neste aparelho.", false);
    desenhar();
  }
  function salvarLocal() { guardar("bilhetes", lista); }

  /* ---------- modo nuvem (Firebase) ---------- */
  let aberta = true;
  // o botão só libera com texto, nome e curso preenchidos
  function conferirCampos() {
    const ok = $("#bil-texto").value.trim().length >= 3 && $("#bil-nome").value.trim().length >= 2 && !!$("#bil-turma").value;
    form.querySelector('button[type="submit"]').disabled = !aberta || !ok;
    $("#bil-falta").hidden = ok || !aberta;
  }
  ["#bil-texto", "#bil-nome", "#bil-turma"].forEach((id) => { $(id).addEventListener("input", conferirCampos); $(id).addEventListener("change", conferirCampos); });
  function aplicarAberta() {
    form.querySelectorAll("textarea, input, select").forEach((c) => { c.disabled = !aberta; });
    conferirCampos();
    if (!aberta) avisar("A parede está fechada para novos bilhetes no momento.", "");
    else if (/fechada/.test(msg.textContent)) avisar("");
  }
  function iniciarNuvem() {
    if (!WT.firebase || !WT.firebase.apiKey) { iniciarLocal("Parede sem conexão com o banco."); return; }
    mostrarStatus("Conectando à parede compartilhada…", false);
    Nuvem.iniciar().then((c) => {
      db = c.db; uid = c.user.uid;
      Nuvem.config(db, (cfg) => {
        aberta = cfg.paredeAberta; aplicarAberta();
        // nesta página a configuração chega ao vivo (dia, Montagem e Perguntas)
        guardar("config", { dia: cfg.dia, montagemVisivel: cfg.montagemVisivel, perguntasVisiveis: cfg.perguntasVisiveis, siteLiberado: cfg.siteLiberado, botaoRecarregar: cfg.botaoRecarregar, modeloPassaporte: cfg.modeloPassaporte, previaEstandes: cfg.previaEstandes, previaPassaporte: cfg.previaPassaporte, previaApresentacao: cfg.previaApresentacao, minigames: cfg.minigames });
        if (window.aplicarConfigWT) aplicarConfigWT(cfg);
      });
      db.collection("depoimentos").where("visivel", "==", true).limit(LIMITE_VISIVEIS).onSnapshot((snap) => {
        modo = "nuvem";
        lista = snap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
        mostrarStatus("Parede ao vivo: os bilhetes aparecem para todos que abrirem esta página.", true);
        desenhar();
      }, () => iniciarLocal("A parede compartilhada não respondeu."));
    }).catch((e) => iniciarLocal(e && /sem-firebase/.test(e.message) ? "Não foi possível carregar o banco compartilhado." : "Sem conexão com a parede compartilhada."));
  }

  // id começa com a hora invertida: no banco, os bilhetes novos vêm primeiro
  function novoId() {
    const inv = String(9999999999999 - Date.now()).padStart(13, "0");
    let r = "";
    for (let i = 0; i < 6; i++) r += "abcdefghijklmnopqrstuvwxyz0123456789"[aleatorio(36)];
    return inv + "_" + r;
  }

  /* ---------- enviar ---------- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const texto = $("#bil-texto").value.replace(/\s+/g, " ").trim();
    const nome = $("#bil-nome").value.replace(/\s+/g, " ").trim();
    const turma = $("#bil-turma").value;
    if (texto.length < 3) { avisar("Escreva um pouco mais sobre o que você gostou.", "erro"); return; }
    if (!Moderacao.permitido(texto)) { avisar("Esse texto tem uma palavra que não pode ser publicada. Reescreva, por favor.", "erro"); return; }
    if (Moderacao.temLink(texto)) { avisar("Links não podem ser publicados na parede.", "erro"); return; }
    if (nome.length < 2) { avisar("Escreva o seu nome.", "erro"); $("#bil-nome").focus(); return; }
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿ' ]*$/.test(nome)) { avisar("No nome, use só letras.", "erro"); return; }
    if (!Moderacao.nomePermitido(nome)) { avisar("Esse nome não pode ser publicado. Use o seu nome de verdade.", "erro"); return; }
    if (!turma) { avisar("Escolha o seu curso.", "erro"); $("#bil-turma").focus(); return; }
    const ultimo = Number(ler("ultimo_bilhete", 0));
    const falta = Math.ceil((ultimo + INTERVALO - Date.now()) / 1000);
    if (falta > 0) { avisar("Aguarde " + falta + " segundos para colar outro bilhete.", "erro"); return; }

    const botao = form.querySelector('button[type="submit"]');
    botao.disabled = true;
    try {
      if (modo === "nuvem") {
        avisar("Colando na parede…");
        const ts = Nuvem.agora();
        const lote = db.batch();
        lote.set(db.collection("limites").doc(uid), { ultimo: ts });
        lote.set(db.collection("depoimentos").doc(novoId()), { texto: texto, nome: nome, turma: turma, uid: uid, criado: ts, denuncias: 0, visivel: true });
        await lote.commit();
      } else {
        lista.unshift({ id: "l" + Date.now(), texto: texto, nome: nome, turma: turma });
        salvarLocal(); desenhar();
      }
      guardar("ultimo_bilhete", Date.now());
      $("#bil-texto").value = ""; // nome e curso continuam preenchidos
      avisar("Bilhete colado na parede. Obrigado!", "ok");
    } catch (err) {
      avisar(Nuvem.negado(err) ? "A parede não aceitou esse bilhete. Confira o texto ou aguarde 30 segundos e tente de novo." : "Sem conexão agora. Tente de novo em instantes.", "erro");
    }
    conferirCampos();
  });

  /* ---------- denunciar (modo nuvem) e apagar (modo local) ---------- */
  mural.addEventListener("click", async (e) => {
    const apagar = e.target.closest("[data-apagar]");
    if (apagar) { lista = lista.filter((b) => b.id !== apagar.dataset.apagar); salvarLocal(); desenhar(); return; }
    const b = e.target.closest("[data-denunciar]");
    if (!b || modo !== "nuvem") return;
    // primeiro toque pede confirmação, para evitar denúncia sem querer
    if (!b.classList.contains("confirmar")) {
      b.classList.add("confirmar"); b.textContent = "Confirmar denúncia?";
      setTimeout(() => { if (b.isConnected) { b.classList.remove("confirmar"); b.textContent = "Denunciar"; } }, 4000);
      return;
    }
    const id = b.dataset.denunciar;
    b.disabled = true; b.textContent = "Enviando…";
    try {
      const ref = db.collection("depoimentos").doc(id);
      await db.runTransaction(async (t) => {
        const doc = await t.get(ref);
        if (!doc.exists) return;
        const n = (doc.data().denuncias || 0) + 1;
        t.set(ref.collection("denuncias").doc(uid), { criado: Nuvem.agora() });
        t.update(ref, { denuncias: n, visivel: n < DENUNCIAS_PARA_ESCONDER });
      });
      denunciados.push(id); guardar("denunciados", denunciados);
      avisar("Denúncia registrada. Com " + DENUNCIAS_PARA_ESCONDER + " denúncias, o bilhete sai da parede.", "ok");
      desenhar();
    } catch (err) {
      if (Nuvem.negado(err)) {
        // a regra recusa uma segunda denúncia do mesmo aparelho
        denunciados.push(id); guardar("denunciados", denunciados);
        avisar("Este aparelho já denunciou esse bilhete.", "");
      } else avisar("Sem conexão agora. Tente denunciar de novo em instantes.", "erro");
      desenhar();
    }
  });

  conferirCampos();
  iniciarNuvem();
})();
