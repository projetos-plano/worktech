/* WorkTech | Sorteio de brindes (página Participe)
   O visitante se inscreve (nome completo, curso, telefone e autorização).
   Quem sorteia é o moderador, na página de acesso restrito.
   Aqui aparece a lista pública de sorteados: nome completo e curso (o telefone nunca). */
(function () {
  "use strict";
  const form = $("#form-sorteio"), msg = $("#msg-sorteio"), status = $("#sort-status"), feito = $("#ins-feito");
  const campoTel = $("#ins-tel");
  let db = null, uid = null, aberto = true, conectado = false;

  $("#ins-turma").innerHTML = '<option value="">Escolha o seu curso</option>' + WT.turmasParede.map((g) =>
    '<optgroup label="' + esc(g.grupo) + '">' + g.cursos.map((c) => '<option value="' + esc(c) + '">' + esc(c) + "</option>").join("") + "</optgroup>").join("");

  const avisar = (texto, tipo) => { msg.className = "msg" + (tipo ? " " + tipo : ""); msg.textContent = texto; };
  const digitos = (t) => String(t).replace(/\D/g, "").slice(0, 11);
  // (38) 99999 9999, sem hífen
  function formatarTel(d) {
    if (d.length <= 2) return d ? "(" + d : "";
    const resto = d.slice(2), corte = d.length === 11 ? 5 : 4;
    return "(" + d.slice(0, 2) + ") " + resto.slice(0, corte) + (resto.length > corte ? " " + resto.slice(corte) : "");
  }
  campoTel.addEventListener("input", () => { campoTel.value = formatarTel(digitos(campoTel.value)); });

  function travar(sim) { form.querySelectorAll("input, select").forEach((c) => { c.disabled = sim; }); conferirCampos(); }
  // o botão só libera com nome completo, curso, telefone e autorização
  function conferirCampos() {
    const ok = /\S+\s+\S+/.test($("#ins-nome").value.trim()) && !!$("#ins-turma").value && digitos(campoTel.value).length >= 10 && $("#ins-ok").checked;
    form.querySelector('button[type="submit"]').disabled = !ok || !conectado || !aberto;
    $("#ins-falta").hidden = ok;
  }
  ["#ins-nome", "#ins-turma", "#ins-tel", "#ins-ok"].forEach((id) => { $(id).addEventListener("input", conferirCampos); $(id).addEventListener("change", conferirCampos); });
  function atualizarStatus() {
    if (!conectado) { status.textContent = "As inscrições precisam de internet."; travar(true); return; }
    status.textContent = aberto ? "Inscrições abertas" : "Inscrições encerradas";
    travar(!aberto);
    if (!aberto) avisar("As inscrições para o sorteio estão encerradas.", "");
    else if (/encerradas/.test(msg.textContent)) avisar("");
  }

  function mostrarInscricao(d) {
    if (!d) { feito.classList.add("oculto"); return; }
    feito.classList.remove("oculto");
    feito.textContent = "Você está inscrito como " + d.nome + " (" + d.turma + "). Para corrigir algum dado, edite e envie de novo.";
    $("#ins-nome").value = d.nome; $("#ins-turma").value = d.turma; campoTel.value = formatarTel(d.telefone || ""); $("#ins-ok").checked = true;
    conferirCampos();
  }

  function desenharSorteados(docs) {
    const lista = $("#sorteados");
    $("#sort-contagem").textContent = docs.length ? docs.length + (docs.length === 1 ? " pessoa sorteada" : " pessoas sorteadas") : "";
    lista.innerHTML = docs.length
      ? docs.map((s) => "<li><b>" + Number(s.ordem) + "º</b><strong>" + esc(s.nome) + "</strong><span>" + esc(s.turma) + "</span></li>").join("")
      : '<li class="vazio">O sorteio ainda não começou. Faça a sua inscrição e fique de olho nesta lista.</li>';
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!conectado || !aberto) return;
    const nome = $("#ins-nome").value.replace(/\s+/g, " ").trim();
    const turma = $("#ins-turma").value, tel = digitos(campoTel.value);
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿ']+( [A-Za-zÀ-ÖØ-öø-ÿ']+)+$/.test(nome)) { avisar("Escreva seu nome completo, com sobrenome, só com letras.", "erro"); $("#ins-nome").focus(); return; }
    if (!Moderacao.nomePermitido(nome)) { avisar("Esse nome não pode ser usado. Escreva o seu nome de verdade.", "erro"); return; }
    if (!turma) { avisar("Escolha o seu curso.", "erro"); $("#ins-turma").focus(); return; }
    if (tel.length < 10 || Number(tel.slice(0, 2)) < 11) { avisar("Confira o telefone: DDD e número, como (38) 99999 9999.", "erro"); campoTel.focus(); return; }
    if (!$("#ins-ok").checked) { avisar("Para participar, marque a autorização do uso do telefone.", "erro"); return; }
    const botao = form.querySelector('button[type="submit"]');
    botao.disabled = true; avisar("Enviando…");
    try {
      const dados = { nome: nome, turma: turma, telefone: tel, consentimento: true, uid: uid, criado: Nuvem.agora() };
      await db.collection("participantes").doc(uid).set(dados);
      mostrarInscricao(dados);
      avisar("Inscrição feita! Boa sorte.", "ok");
    } catch (err) {
      avisar(Nuvem.negado(err) ? "A inscrição não foi aceita. Confira os dados ou veja se as inscrições ainda estão abertas." : "Sem conexão agora. Tente de novo em instantes.", "erro");
    }
    conferirCampos();
  });

  desenharSorteados([]);
  if (!WT.firebase || !WT.firebase.apiKey) { atualizarStatus(); return; }
  Nuvem.iniciar().then((c) => {
    db = c.db; uid = c.user.uid; conectado = true;
    atualizarStatus();
    Nuvem.config(db, (cfg) => { aberto = cfg.inscricoesAbertas; atualizarStatus(); });
    db.collection("participantes").doc(uid).get().then((d) => { if (d.exists) mostrarInscricao(d.data()); }).catch(() => {});
    db.collection("sorteados").orderBy("ordem").onSnapshot((snap) => desenharSorteados(snap.docs.map((d) => d.data())), () => {});
  }).catch(() => { conectado = false; atualizarStatus(); });
})();
