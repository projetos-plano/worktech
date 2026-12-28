/* WorkTech | página dos estandes */
(function () {
  "use strict";
  const dois = (n) => String(n).padStart(2, "0");
  const temasDo = (n) => WT.temas.filter((t) => t.estande === n);

  /* ---------- os 9 estandes ---------- */
  $("#lista-estandes").innerHTML = WT.estandes.map((e, i) => {
    const temas = temasDo(e.n).map((t) =>
      '<article class="tema"><h3>' + esc(t.nome) + "</h3><p>" + esc(t.texto) + '</p><p class="disc">Vem da disciplina: ' + esc(t.disciplina) + "</p></article>").join("");
    // o atributo data-minigame deixa a moderação esconder o link quando o minigame está desligado
    const MG = { sql: "bancada" };
    const ativ = e.atividades.map((k) => '<li data-minigame="' + (MG[k] || k) + '"><a href="' + WT.atividades[k].pagina + '">' + esc(WT.atividades[k].nome) + "</a></li>").join("");
    const prox = WT.estandes[i + 1];
    return '<article class="estande" id="estande-' + e.n + '">' +
      '<div><div class="grande"><small>Estande</small>' + dois(e.n) + "</div>" +
      '<p class="seta">' + (prox ? "Depois: Estande " + dois(prox.n) + ", " + esc(prox.curto) : "Último estande do percurso") + "</p></div>" +
      "<div><h2>" + esc(e.nome) + '</h2><p class="ideia">' + esc(e.ideia) + "</p>" +
      (temas ? '<div class="temas-e">' + temas + "</div>" : "") +
      '<div class="extras"><div class="caixa clara"><h4>O que você vai ver</h4><ul>' + e.voce.map((v) => "<li>" + esc(v) + "</li>").join("") + "</ul></div>" +
      (ativ ? '<div class="caixa preta"><h4>Jogue também nesta página</h4><ul>' + ativ + "</ul></div>" : "") +
      "</div></div></article>";
  }).join("");

  /* ---------- escolher o estande pelo número (um por vez) ---------- */
  const lista = $("#lista-estandes"), botoes = $("#numeros-est");
  botoes.innerHTML = WT.estandes.map((e) => '<button type="button" data-escolhe="' + e.n + '" aria-pressed="false"><b>' + dois(e.n) + "</b><span>" + esc(e.curto) + "</span></button>").join("");
  // navegação de um estande para o próximo, embaixo de cada um
  $$(".estande", lista).forEach((art, i) => {
    const ant = WT.estandes[i - 1], prox = WT.estandes[i + 1];
    art.querySelector(":scope > div:last-child").insertAdjacentHTML("beforeend", '<div class="estande-nav">' +
      '<button type="button" data-escolhe="' + (ant ? ant.n : "") + '"' + (ant ? "" : " hidden") + ">← Estande " + (ant ? dois(ant.n) : "") + "</button>" +
      '<button type="button" data-escolhe="' + (prox ? prox.n : "") + '"' + (prox ? "" : " hidden") + ">Estande " + (prox ? dois(prox.n) : "") + " →</button></div>");
  });
  function escolher(n, rolar) {
    n = Math.min(9, Math.max(1, Number(n) || 1));
    $$(".estande", lista).forEach((art) => { art.hidden = art.id !== "estande-" + n; });
    $$("[data-escolhe]", botoes).forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.escolhe) === n)));
    $$('.secoes a.num-sec').forEach((a) => a.classList.toggle("atual", a.getAttribute("href") === "#estande-" + n));
    if (rolar && location.hash !== "#estande-" + n) history.replaceState(null, "", "#estande-" + n);
    if (rolar) $("#estandes").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-escolhe]");
    if (b && b.dataset.escolhe) { escolher(b.dataset.escolhe, true); return; }
    // links para #estande-N (mapa, atalhos 01 a 09 do submenu) também escolhem
    const a = ev.target.closest('a[href^="#estande-"]');
    if (a) { ev.preventDefault(); escolher(a.getAttribute("href").split("-")[1], true); }
  });
  // quem chega com estandes.html#estande-4 já vê o 4
  const doEndereco = () => { const m = location.hash.match(/^#estande-(\d)$/); return m ? Number(m[1]) : 0; };
  window.addEventListener("hashchange", () => { if (doEndereco()) escolher(doEndereco(), true); });
  escolher(doEndereco() || 1, !!doEndereco());
})();
