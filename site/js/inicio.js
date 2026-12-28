/* WorkTech | página inicial */
(function () {
  "use strict";
  // Mini passaporte: usa a mesma chave do passaporte completo da página Participe
  const pp = $("#pp-carimbos");
  if (pp) {
    let vis = ler("passaporte", []);
    if (!Array.isArray(vis)) vis = [];
    const desenhar = () => {
      pp.innerHTML = WT.estandes.map((e) => '<button type="button" data-pp="' + e.n + '" aria-pressed="' + vis.includes(e.n) + '" title="' + esc(e.nome) + '" aria-label="Estande ' + e.n + ": " + esc(e.nome) + '">' + e.n + "</button>").join("");
      const n = vis.length, total = WT.estandes.length;
      $("#pp-conta").textContent = n === total ? "Percurso completo! Você visitou os 9 estandes." : n + " de " + total + " estandes visitados";
      $("#pp-barra").style.width = (n / total * 100) + "%";
      PassaporteImg.story($("#pp-story"), vis, $("#pp-nome").value);
    };
    pp.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-pp]");
      if (!b) return;
      const n = Number(b.dataset.pp);
      vis = vis.includes(n) ? vis.filter((x) => x !== n) : vis.concat(n);
      guardar("passaporte", vis); desenhar();
      const novo = pp.querySelector('[data-pp="' + n + '"]'); if (novo) novo.focus();
    });
    // nome na imagem (opcional) e download direto daqui
    const campoNome = $("#pp-nome"), msg = $("#pp-msg");
    // o nome não fica guardado: a cada visita o campo começa vazio e a imagem mostra o padrão
    // "Percurso do WorkTech / Colégio Plano", até a pessoa escrever o próprio nome
    try { localStorage.removeItem("wt_passaporte_nome"); } catch (e) {}
    campoNome.value = "";
    campoNome.addEventListener("input", () => PassaporteImg.story($("#pp-story"), vis, campoNome.value));
    $("#pp-baixar").addEventListener("click", () => {
      const nome = campoNome.value.trim();
      if (nome && !PassaporteImg.nomeSeguro(nome)) { msg.className = "msg erro"; msg.textContent = "Esse nome não pode ir na imagem. Escreva o seu nome de verdade."; return; }
      try { PassaporteImg.baixar(vis, nome); msg.className = "msg ok"; msg.textContent = "Imagem gerada! Agora é só compartilhar."; }
      catch (e) { msg.className = "msg erro"; msg.textContent = "Este navegador não conseguiu gerar a imagem."; }
    });
    PassaporteImg.pronto.then(desenhar);
    desenhar();
  }
})();
