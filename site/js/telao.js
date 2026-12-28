/* WorkTech | modo telão: slides automáticos para TV ou projetor */
(function () {
  "use strict";
  const dois = (n) => String(n).padStart(2, "0");
  const tl = $("#tl"), alvo = $("#tl-slide"), barra = $("#tl-barra");

  // Contagem de dias até o evento (mesma regra do comum.js)
  function contagem() {
    const [a, m, d] = WT.evento.data.split("-").map(Number);
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const dias = Math.round((new Date(a, m - 1, d) - hoje) / 86400000);
    if (WT.config && WT.config.dia === 0) return "Data a definir";
    return dias > 1 ? "Faltam " + dias + " dias" : dias === 1 ? "É amanhã" : dias === 0 ? "É hoje" : "Já aconteceu";
  }

  /* ---------- slides: [html, segundos] ---------- */
  const slides = [];
  slides.push([() =>
    '<p class="tl-rotulo">Colégio Plano · Curso Técnico em Informática · Turmas 07 - 08 - 09</p>' +
    '<h1 class="tl-h gigante">Work<span>Tech</span></h1>' +
    '<p class="tl-p">Venha ver de perto, testar e aprender sobre o mundo da informática!</p>' +
    '<div class="tl-fatos"><div><small>Data</small><strong>' + esc(WT.evento.dataTexto) + "</strong></div><div><small>Local</small><strong>" + esc(WT.evento.local) +
    "</strong></div><div><small>Estandes</small><strong>" + WT.estandes.length + "</strong></div><div><small>Contagem</small><strong>" + contagem() + "</strong></div></div>", 10]);

  slides.push([() =>
    '<div class="tl-duas"><div><p class="tl-rotulo">Como funciona</p><h1 class="tl-h uma-linha" style="font-size:calc(var(--u) * 5)">Siga do 1 ao 9</h1>' +
    '<p class="tl-p">O percurso faz um U pela quadra, do mais básico ao mais avançado. Em cada estande, os alunos mostram, explicam e propõem uma atividade rápida. Nas duas curvas ficam os computadores para praticar.</p></div>' +
    mapaPercurso() + "</div>", 12]);

  WT.estandes.forEach((e, i) => {
    const prox = WT.estandes[i + 1];
    slides.push([() =>
      '<div class="tl-estande"><div class="tl-grande" aria-hidden="true">' + dois(e.n) + "</div><div>" +
      '<p class="tl-rotulo">Estande ' + dois(e.n) + "</p><h1 class=\"tl-h\">" + esc(e.nome) + "</h1>" +
      '<p class="tl-p">' + esc(e.ideia) + "</p>" +
      '<ul class="tl-lista">' + e.voce.map((v) => "<li>" + esc(v) + "</li>").join("") + "</ul>" +
      '<p class="tl-prox">' + (prox ? "Depois: <b>Estande " + dois(prox.n) + "</b> · " + esc(prox.curto) : "Último estande do percurso") + "</p></div></div>", 12]);
  });

  const JOGOS = [["Estande 02", "Nome em binário"], ["Estande 03", "Algoritmo humano"], ["Estandes 03 e 05", "Bancada de práticas"], ["Estande 04", "Uma pequena rede"],
    ["Palavras", "Tradutor do informatiquês"], ["Estande 06", "Caça ao phishing"], ["Estande 08", "Escolha um item"], ["Participe", "Passaporte WorkTech"]];
  slides.push([() =>
    '<p class="tl-rotulo">No celular</p><h1 class="tl-h">Jogue também na página do WorkTech</h1>' +
    '<div class="tl-jogos">' + JOGOS.map((j) => "<div><small>" + esc(j[0]) + "</small>" + esc(j[1]) + "</div>").join("") + "</div>", 10]);

  slides.push([() =>
    '<p class="tl-rotulo">Passaporte WorkTech</p><h1 class="tl-h">Carimbe cada estande que visitar</h1>' +
    '<p class="tl-p">Abra a página do WorkTech no celular, toque no número de cada estande e acompanhe no mapa o que falta.</p>', 9]);

  slides.push([() =>
    '<p class="tl-rotulo">No fim da visita</p><h1 class="tl-h">Deixe a sua opinião e concorra a brindes</h1>' +
    '<div class="tl-jogos tl-dois"><div><small>Parede de depoimentos</small>Conte o que você mais gostou e cole o seu bilhete na parede</div>' +
    '<div><small>Sorteio de brindes</small>Inscreva-se pelo celular e acompanhe o sorteio ao vivo na quadra</div></div>', 10]);

  // QR Code grande: o jeito mais rápido de abrir o site no celular
  slides.push([() =>
    '<div class="tl-qr-slide"><img src="img/qrcode.svg" alt="QR Code do site do WorkTech" width="330" height="330"><div>' +
    '<p class="tl-rotulo">Aponte a câmera do celular</p><h1 class="tl-h">Abra o WorkTech no seu celular</h1>' +
    '<p class="tl-p">Passaporte, minigames, parede de depoimentos e sorteio de brindes, tudo na mesma página.</p>' +
    '<p class="tl-site">' + esc(WT.evento.siteCurto || "") + "</p></div></div>", 12]);

  /* ---------- controle ---------- */
  let atual = 0, pausado = false, timer = 0, troca = 0;
  const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function mostrar(i) {
    atual = (i + slides.length) % slides.length;
    clearTimeout(timer); clearTimeout(troca);
    const seg = slides[atual][1];
    alvo.classList.add("saindo");
    troca = setTimeout(() => {
      alvo.innerHTML = '<div class="tl-escala">' + slides[atual][0]() + "</div>";
      caber();
      alvo.classList.remove("saindo");
      $("#tl-conta").textContent = dois(atual + 1) + " / " + dois(slides.length);
      barra.classList.remove("correndo"); void barra.offsetWidth;
      barra.style.setProperty("--dur", seg + "s");
      if (!pausado) barra.classList.add("correndo");
    }, calma ? 0 : 450);
    if (!pausado) timer = setTimeout(() => mostrar(atual + 1), seg * 1000 + (calma ? 0 : 450));
  }
  // Se o slide não couber na altura disponível, reduz até caber
  const palco = $(".tl-palco");
  function caber() {
    const e = alvo.firstChild;
    if (!e) return;
    e.style.transform = "";
    const cs = getComputedStyle(palco);
    const livre = palco.clientHeight - 8, alto = e.scrollHeight;
    const largo = palco.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), larg = e.scrollWidth;
    const r = Math.min(1, livre / alto, larg ? largo / larg : 1);
    if (r >= 1) return;
    // reduz a partir do canto de cima e depois centraliza na altura do palco
    e.style.transformOrigin = "left top";
    e.style.transform = "scale(" + r.toFixed(3) + ")";
    // mede sem a animação de entrada do slide, que desloca tudo alguns pixels
    alvo.style.transition = "none"; alvo.style.transform = "none";
    const a = e.getBoundingClientRect(), b = palco.getBoundingClientRect();
    alvo.style.transform = ""; void alvo.offsetWidth; alvo.style.transition = "";
    const dy = b.top + (b.height - a.height) / 2 - a.top;
    e.style.transform = "translateY(" + dy.toFixed(1) + "px) scale(" + r.toFixed(3) + ")";
  }
  window.addEventListener("resize", caber);
  document.addEventListener("fullscreenchange", () => setTimeout(caber, 120));

  function pausar() {
    pausado = !pausado;
    tl.classList.toggle("pausado", pausado);
    $("#t-pausa").textContent = pausado ? "Continuar" : "Pausar";
    if (pausado) clearTimeout(timer); else mostrar(atual);
  }
  function telaCheia() {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(() => {});
    } catch (e) {}
  }
  $("#t-prox").addEventListener("click", () => mostrar(atual + 1));
  $("#t-ant").addEventListener("click", () => mostrar(atual - 1));
  $("#t-pausa").addEventListener("click", pausar);
  $("#t-cheia").addEventListener("click", telaCheia);
  document.addEventListener("fullscreenchange", () => { $("#t-cheia").textContent = document.fullscreenElement ? "Sair da tela cheia" : "Tela cheia"; });
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") mostrar(atual + 1);
    else if (e.key === "ArrowLeft") mostrar(atual - 1);
    else if (e.key === " ") { e.preventDefault(); pausar(); }
    else if (e.key === "f" || e.key === "F") telaCheia();
  });

  // Controles e cursor somem depois de 3 segundos sem mexer o mouse
  let quieto = 0;
  const acordar = () => {
    tl.classList.remove("quieto", "sem-cursor");
    clearTimeout(quieto);
    quieto = setTimeout(() => tl.classList.add("quieto", "sem-cursor"), 3000);
  };
  ["mousemove", "touchstart", "keydown"].forEach((ev) => document.addEventListener(ev, acordar, { passive: true }));
  acordar();

  // Relógio no topo
  const hora = () => { const d = new Date(); $("#tl-hora").textContent = dois(d.getHours()) + ":" + dois(d.getMinutes()); };
  hora(); setInterval(hora, 15000);

  // ?embutido: dentro da janela da tela Em breve, sem o botão Sair
  if (/[?&]embutido\b/.test(location.search)) tl.classList.add("embutido");

  mostrar(0);
})();
