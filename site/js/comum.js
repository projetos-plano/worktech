/* WorkTech | funções usadas por todas as páginas */
(function () {
  "use strict";

  // Atalhos
  window.$ = (s, el) => (el || document).querySelector(s);
  window.$$ = (s, el) => Array.from((el || document).querySelectorAll(s));

  // Escapa texto antes de juntar em HTML
  window.esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Guarda e lê do navegador sem quebrar quando o armazenamento está bloqueado
  window.guardar = (chave, valor) => { try { localStorage.setItem("wt_" + chave, JSON.stringify(valor)); } catch (e) {} };
  window.ler = (chave, padrao) => {
    try { const v = localStorage.getItem("wt_" + chave); return v === null ? padrao : JSON.parse(v); }
    catch (e) { return padrao; }
  };

  // Sorteio justo (Fisher e Yates) com números aleatórios do navegador
  window.aleatorio = (max) => {
    if (window.crypto && crypto.getRandomValues) {
      const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % max;
    }
    return Math.floor(Math.random() * max);
  };
  window.embaralhar = (lista) => {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = aleatorio(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  /* ---------- Mapa do percurso em U na quadra ----------
     opcoes.visitados: números já visitados (pintados de azul)
     opcoes.proximo: número destacado como próximo
     opcoes.links: cada estande vira link para a página de estandes */
  function quebrar(texto) {
    const p = texto.split(" ");
    if (p.length < 2) return [texto];
    let melhor = [texto], nota = 1e9;
    for (let i = 1; i < p.length; i++) {
      const a = p.slice(0, i).join(" "), b = p.slice(i).join(" ");
      const n = Math.max(a.length, b.length);
      if (n < nota) { nota = n; melhor = [a, b]; }
    }
    return melhor;
  }
  /* Setas paradas sobre a trilha, entre um estande e o próximo, mostrando o sentido do percurso. */
  function setasPercurso(P, pos) {
    const ordem = [{ x: 40, y: 90 }].concat(P.topo.concat(P.lado, P.baixo).map((n) => pos[n]).filter(Boolean), [{ x: 40, y: 430 }]);
    const seta = (x, y, ang) => '<path d="M-4 -5 L3 0 L-4 5" transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + ang + ')" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
    let g = '<g class="setas" aria-hidden="true">';
    for (let i = 0; i < ordem.length - 1; i++) {
      const a = ordem[i], b = ordem[i + 1];
      if (a.y === b.y) g += seta((a.x + b.x) / 2, a.y, b.x > a.x ? 0 : 180);
      else if (a.x === b.x) g += seta(a.x, (a.y + b.y) / 2, b.y > a.y ? 90 : -90);
      else if (b.x === 520) g += seta(520, (140 + b.y) / 2, 90);
      else if (a.x === 520) g += seta(520, (a.y + 380) / 2, 90);
    }
    return g + "</g>";
  }
  /* Fileiras de computadores da prática (WT.percurso.pcs = quantos em cada curva): monitores
     em arco, colados por fora das duas curvas do U, sobre uma bancada curva. Sem texto. */
  function fileirasPcs(P) {
    const qtd = Math.max(0, Math.min(5, +P.pcs || 0));
    if (!qtd) return "";
    const r = 84, curvas = [[470, 140, -84, -6], [470, 380, 6, 84]];
    const pt = (cx, cy, rr, g) => [cx + rr * Math.cos(g * Math.PI / 180), cy + rr * Math.sin(g * Math.PI / 180)];
    return curvas.map((c) => {
      const [cx, cy, g0, g1] = c, ini = pt(cx, cy, r, g0 - 6), fim = pt(cx, cy, r, g1 + 6);
      let g = '<g class="pcs" aria-hidden="true"><path d="M' + ini[0].toFixed(1) + " " + ini[1].toFixed(1) + " A" + r + " " + r + " 0 0 1 " + fim[0].toFixed(1) + " " + fim[1].toFixed(1) +
        '" fill="none" stroke="#162750" stroke-width="32" stroke-linecap="round"/>';
      for (let i = 0; i < qtd; i++) {
        const ang = qtd === 1 ? (g0 + g1) / 2 : g0 + (g1 - g0) * i / (qtd - 1), q = pt(cx, cy, r, ang);
        g += '<g transform="translate(' + q[0].toFixed(1) + " " + q[1].toFixed(1) + ') scale(1.15)">' +
          '<rect x="-11" y="-8" width="22" height="14" rx="0" fill="#0d1a3a" stroke="#9db8ff" stroke-width="1.8"/>' +
          '<rect x="-7.5" y="-4.5" width="15" height="7" rx="0" fill="#2f63e0"/>' +
          '<path d="M-2 6v3M-5 9.5h10" stroke="#9db8ff" stroke-width="1.8" stroke-linecap="round"/></g>';
      }
      return g + "</g>";
    }).join("");
  }
  // nomes em até 3 linhas curtas, para caber 4 estandes por linha
  function quebrar3(texto) {
    const d = quebrar(texto);
    if (d.length < 2 || Math.max(d[0].length, d[1].length) <= 13) return d;
    const p = texto.split(" ");
    let melhor = d, nota = Math.max(d[0].length, d[1].length);
    for (let i = 1; i < p.length - 1; i++) for (let j = i + 1; j < p.length; j++) {
      const l = [p.slice(0, i).join(" "), p.slice(i, j).join(" "), p.slice(j).join(" ")], n = Math.max(...l.map((x) => x.length));
      if (n < nota) { nota = n; melhor = l; }
    }
    return melhor;
  }
  const espaco = (a, b, n) => n === 1 ? [(a + b) / 2] : Array.from({ length: n }, (_, k) => a + (b - a) * k / (n - 1));
  window.mapaPercurso = function (opcoes) {
    const o = opcoes || {}, visit = o.visitados || [];
    const P = WT.percurso, pos = {};
    // com 4 em cada linha, as paradas se espalham mais para caber os nomes
    const x0 = P.topo.length > 3 ? 122 : 110, x1 = P.topo.length > 3 ? 440 : 410, compacto = P.topo.length > 3;
    espaco(x0, x1, P.topo.length).forEach((x, k) => { pos[P.topo[k]] = { x: x, y: 90, lado: "baixo" }; });
    P.lado.forEach((n, k) => { pos[n] = { x: 520, y: 140 + (k + 1) * 240 / (P.lado.length + 1), lado: "esquerda" }; });
    espaco(P.baixo.length > 3 ? 440 : 410, P.baixo.length > 3 ? 122 : 110, P.baixo.length).forEach((x, k) => { pos[P.baixo[k]] = { x: x, y: 430, lado: compacto ? "cima" : "baixo" }; });
    const caminho = "M40 90 H470 A50 50 0 0 1 520 140 V380 A50 50 0 0 1 470 430 H40";
    let s = '<svg class="mapa" viewBox="0 0 600 520" role="group" aria-label="Percurso em U na quadra: começa no estande 1 e termina no 9">' +
      '<rect x="14" y="14" width="572" height="492" rx="0" fill="#0a1022" stroke="#22345e" stroke-width="2" pointer-events="none"/>' +
      '<g fill="none" stroke="#1a2a4f" stroke-width="2" pointer-events="none"><line x1="300" y1="14" x2="300" y2="506"/><circle cx="300" cy="260" r="58"/><rect x="14" y="190" width="70" height="140"/><rect x="516" y="190" width="70" height="140"/></g>' +
      '<text x="270" y="266" text-anchor="middle" fill="#3d5a9e" font-family="Archivo, sans-serif" font-size="18" font-weight="700">Quadra</text>' +
      '<path d="' + caminho + '" fill="none" stroke="#2f63e0" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<text x="40" y="64" fill="#9db8ff" font-family="Archivo, sans-serif" font-size="15" font-weight="700">Entrada</text>' +
      '<text x="40" y="' + (compacto ? 470 : 412) + '" fill="#9db8ff" font-family="Archivo, sans-serif" font-size="15" font-weight="700">Saída</text>';
    s += setasPercurso(P, pos) + fileirasPcs(P);
    WT.estandes.forEach((e) => {
      const p = pos[e.n];
      if (!p) return;
      const feito = visit.includes(e.n), prox = o.proximo === e.n;
      const linhas = compacto && p.lado !== "esquerda" ? quebrar3(e.curto) : quebrar(e.curto);
      let rot = "";
      if (p.lado === "esquerda") {
        const y0 = p.y - (linhas.length - 1) * 9 + 5;
        rot = linhas.map((l, i) => '<tspan x="' + (p.x - 36) + '" y="' + (y0 + i * 18) + '">' + esc(l) + "</tspan>").join("");
        rot = '<text class="rot" text-anchor="end">' + rot + "</text>";
      } else if (p.lado === "cima") {
        rot = '<text class="rot rot-c" text-anchor="middle">' + linhas.map((l, i) => '<tspan x="' + p.x + '" y="' + (p.y - 40 - (linhas.length - 1 - i) * 16) + '">' + esc(l) + "</tspan>").join("") + "</text>";
      } else {
        rot = '<text class="rot' + (compacto ? " rot-c" : "") + '" text-anchor="middle">' + linhas.map((l, i) => '<tspan x="' + p.x + '" y="' + (p.y + 46 + i * (compacto ? 16 : 18)) + '">' + esc(l) + "</tspan>").join("") + "</text>";
      }
      // paradas em quadrado de canto levemente arredondado, no padrão dos botões do site
      const g = (prox ? '<rect class="pulso" x="' + (p.x - 33) + '" y="' + (p.y - 33) + '" width="66" height="66" rx="0" fill="none" stroke="#9db8ff" stroke-width="3"/>' : "") +
        '<rect class="parada" x="' + (p.x - 24) + '" y="' + (p.y - 24) + '" width="48" height="48" rx="0" data-cx="' + p.x + '" data-cy="' + p.y + '" fill="' + (feito ? "#2f63e0" : "#fff") + '" stroke="' + (feito ? "#fff" : "#2f63e0") + '" stroke-width="5"/>' +
        '<text class="num" x="' + p.x + '" y="' + (p.y + 7) + '" text-anchor="middle" font-family="Archivo, sans-serif" font-size="20" font-weight="800" fill="' + (feito ? "#fff" : "#050608") + '">' + e.n + "</text>" + rot;
      s += o.links ? '<a href="estandes.html#estande-' + e.n + '" aria-label="Estande ' + e.n + ": " + esc(e.nome) + '">' + g + "</a>"
        : o.pistas ? '<g class="parada-g" data-n="' + e.n + '" tabindex="0" role="button" aria-label="Estande ' + e.n + ": " + esc(e.curto) + '">' + g + "</g>"
        : "<g>" + g + "</g>";
    });
    return s + "</svg>";
  };
  $$("[data-mapa]").forEach((el) => { el.innerHTML = mapaPercurso({ links: true }); });

  // Barra de abas no celular (só nas páginas públicas, que têm o topo com menu)
  if ($(".topo .menu") && !$(".abas-cel")) {
    const pagina = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const icone = {
      inicio: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
      estandes: '<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/>',
      jogos: '<rect x="3" y="7" width="18" height="11" rx="0"/><path d="M8 11v4M6 13h4"/><circle cx="16" cy="12" r="1"/><circle cx="18" cy="14.5" r="1"/>',
      participe: '<path d="M5 5h14v10H9l-4 4z"/><path d="M9 9h6M9 12h4"/>'
    };
    const abas = [["index.html", "Início", "inicio"], ["estandes.html", "Estandes", "estandes"], ["atividades.html", "Minigames", "jogos"], ["evento.html", "Participe", "participe"]];
    const nav = document.createElement("nav");
    nav.className = "abas-cel";
    nav.setAttribute("aria-label", "Navegação rápida");
    nav.innerHTML = abas.map((a) => '<a href="' + a[0] + '"' + (a[0] === pagina ? ' aria-current="page"' : "") + '><svg viewBox="0 0 24 24" aria-hidden="true">' + icone[a[2]] + "</svg><span>" + a[1] + "</span></a>").join("");
    document.body.appendChild(nav);
    document.body.classList.add("com-abas");
    // com o teclado do celular aberto, a barra sai do caminho
    document.addEventListener("focusin", (e) => { if (e.target.matches("input:not([type=checkbox]):not([type=radio]), textarea, select")) document.body.classList.add("digitando"); });
    document.addEventListener("focusout", () => document.body.classList.remove("digitando"));
  }

  /* Atalhos que rolam para o lado (Minigames, Participe): no celular ganham setas nas pontas.
     A barra vai para dentro de uma caixa, que é quem acompanha a rolagem da página. */
  $$("nav.secoes").forEach((nav) => {
    const caixa = document.createElement("div");
    caixa.className = "secoes-caixa";
    nav.parentNode.insertBefore(caixa, nav);
    caixa.appendChild(nav);
    const seta = (lado, rotulo, d) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "secoes-seta " + lado; b.hidden = true;
      b.setAttribute("aria-label", rotulo);
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
      b.addEventListener("click", () => nav.scrollBy({ left: (lado === "esq" ? -1 : 1) * Math.max(120, nav.clientWidth * 0.7), behavior: "smooth" }));
      caixa.appendChild(b);
      return b;
    };
    const esq = seta("esq", "Ver os atalhos anteriores", "M15 5l-7 7 7 7");
    const dir = seta("dir", "Ver os próximos atalhos", "M9 5l7 7-7 7");
    const conferir = () => {
      const max = nav.scrollWidth - nav.clientWidth;
      esq.hidden = max <= 4 || nav.scrollLeft <= 4;
      dir.hidden = max <= 4 || nav.scrollLeft >= max - 4;
    };
    nav.addEventListener("scroll", conferir, { passive: true });
    window.addEventListener("resize", conferir);
    window.addEventListener("load", conferir);
    // atalhos podem aparecer ou sumir pela moderação (minigames, montagem, perguntas)
    try { new MutationObserver(conferir).observe(nav, { subtree: true, attributes: true, attributeFilter: ["hidden", "style", "class"] }); } catch (e) {}
    conferir(); setTimeout(conferir, 600);
  });

  /* Compartilhar o site: no celular abre a folha de compartilhar do próprio aparelho (WhatsApp, Instagram...);
     onde não houver, abre um painel com o link, Copiar link e WhatsApp. */
  const ICO_COMP = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4"/></svg>';
  window.WT_ICO_COMP = ICO_COMP;
  window.compartilharSite = async function () {
    const url = (WT.evento && WT.evento.site) || location.href.split(/[?#]/)[0].replace(/[^/]*$/, "");
    const d = { title: "WorkTech | Colégio Plano", text: "Vem ver o WorkTech, a feira de tecnologia do Curso Técnico em Informática do Colégio Plano!", url: url };
    if (navigator.share) {
      try { await navigator.share(d); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    painelCompartilhar(d);
  };
  function painelCompartilhar(d) {
    const velho = $(".compart"); if (velho) velho.remove();
    const p = document.createElement("div");
    p.className = "compart";
    p.innerHTML = '<div class="compart-caixa" role="dialog" aria-modal="true" aria-labelledby="compart-t">' +
      '<h2 id="compart-t">Compartilhe com um amigo</h2><p>Mande o link do WorkTech para quem também vai gostar.</p>' +
      '<input type="text" readonly value="' + esc(d.url) + '" aria-label="Link do WorkTech">' +
      '<div class="compart-botoes"><button type="button" class="botao primario" data-c="copiar">Copiar link</button>' +
      '<a class="botao escuro" data-c="whats" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(d.text + " " + d.url) + '">WhatsApp</a>' +
      '<button type="button" class="botao contorno" data-c="fechar">Fechar</button></div><p class="compart-msg" role="status"></p></div>';
    document.body.appendChild(p);
    const fechar = () => { p.remove(); document.removeEventListener("keydown", esc_); };
    const esc_ = (e) => { if (e.key === "Escape") fechar(); };
    document.addEventListener("keydown", esc_);
    p.addEventListener("click", (e) => { if (e.target === p) fechar(); });
    $('[data-c="fechar"]', p).addEventListener("click", fechar);
    $('[data-c="copiar"]', p).addEventListener("click", () => {
      const campo = $("input", p), ok = () => { $(".compart-msg", p).textContent = "Link copiado! Agora é só colar onde quiser."; };
      const velhoJeito = () => { campo.select(); try { document.execCommand("copy"); ok(); } catch (e) { $(".compart-msg", p).textContent = "Selecione o link acima e copie."; } };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(d.url).then(ok, velhoJeito); else velhoJeito();
    });
    $('[data-c="copiar"]', p).focus();
  }
  // botão no topo das páginas públicas
  $$(".topo .miolo").forEach((m) => {
    if ($(".compartilhar-topo", m)) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "compartilhar-topo";
    b.innerHTML = ICO_COMP + "<span>Compartilhar</span>";
    b.setAttribute("aria-label", "Compartilhar o site do WorkTech");
    b.addEventListener("click", () => window.compartilharSite());
    m.appendChild(b);
  });

  // Menu do celular
  const botao = $(".abrir-menu"), menu = $(".menu");
  if (botao && menu) {
    botao.addEventListener("click", () => {
      const aberto = menu.classList.toggle("aberto");
      botao.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
    menu.addEventListener("click", (e) => { if (e.target.tagName === "A") menu.classList.remove("aberto"); });
  }

  // Contagem regressiva (qualquer elemento com data-contagem)
  function contar() {
    if (WT.config && WT.config.dia === 0) { $$("[data-contagem]").forEach((el) => { el.textContent = "Data a definir"; }); return; }
    const [a, m, d] = WT.evento.data.split("-").map(Number);
    const dataEvento = new Date(a, m - 1, d); // data local, sem fuso UTC
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const dias = Math.round((dataEvento - hoje) / 86400000);
    $$("[data-contagem]").forEach((el) => {
      if (dias > 1) el.textContent = "Faltam " + dias + " dias";
      else if (dias === 1) el.textContent = "É amanhã!";
      else if (dias === 0) el.textContent = "É hoje!";
      else el.textContent = "Edição realizada";
    });
  }

  /* ---------- configuração feita pelo moderador (config/site no Firestore) ----------
     dia do evento (o mês fica fixo), Montagem relâmpago e Perguntas rápidas visíveis ou não.
     A página lê o documento público por uma chamada simples (sem carregar o Firebase),
     guarda uma cópia neste aparelho e usa a cópia quando estiver sem internet. */
  const diaPadrao = Number(WT.evento.data.split("-")[2]);
  function aplicarConfig(c) {
    // 0 = data a definir (aparece "00 de abril"); senão, de 1 a 31
    const n = Number(c.dia);
    const dia = c.dia === 0 || c.dia === "0" ? 0 : n >= 1 && n <= 31 ? n : diaPadrao;
    const [ano, mes] = WT.evento.data.split("-");
    WT.evento.data = ano + "-" + mes + "-" + String(dia || diaPadrao).padStart(2, "0");
    WT.evento.dataTexto = (dia === 0 ? "00" : dia) + " de " + WT.evento.mesTexto;
    WT.config = { dia: dia, montagemVisivel: c.montagemVisivel !== false, perguntasVisiveis: c.perguntasVisiveis !== false, siteLiberado: c.siteLiberado !== false, botaoRecarregar: c.botaoRecarregar === true, modeloPassaporte: c.modeloPassaporte === "circuitos" ? "circuitos" : "normal", previaEstandes: c.previaEstandes === true, previaPassaporte: c.previaPassaporte === true, previaApresentacao: c.previaApresentacao === true, minigames: (c.minigames && typeof c.minigames === "object") ? c.minigames : {} };
    $$("[data-dia]").forEach((el) => { el.textContent = WT.evento.dataTexto; });
    $$("[data-config]").forEach((el) => { el.hidden = WT.config[el.dataset.config] === false; });
    // minigames desligados na moderação somem (seção, atalhos e links), inclusive dos que aparecem depois
    const desligados = Object.keys(WT.config.minigames).filter((k) => WT.config.minigames[k] === false);
    let estilo = document.getElementById("wt-minigames");
    if (!estilo) { estilo = document.createElement("style"); estilo.id = "wt-minigames"; document.head.appendChild(estilo); }
    estilo.textContent = desligados.map((k) => '[data-minigame="' + k + '"]{display:none!important}').join("");
    const semNenhum = document.getElementById("sem-minigames");
    if (semNenhum) semNenhum.hidden = desligados.length < 7;
    contar();
    portao();
    document.dispatchEvent(new CustomEvent("wt-config", { detail: WT.config }));
  }

  /* ---------- tela "Em breve" ----------
     Enquanto o moderador não libera o site, as páginas públicas mostram esta tela.
     Ela é uma vitrine, não uma tranca: o conteúdo continua nos arquivos do site.
     Não aparece na moderação nem no telão do sorteio (páginas sem a marca wt-portao).
     ?embreve no endereço mostra a tela para conferir; "wt_previa" deixa o moderador ver o site fechado.
     ?versite (botão Ver site da moderação) mostra o site completo só nesta aba, mesmo fechado. */
  let relogioEmBreve = 0;
  function portao() {
    if (!document.querySelector('meta[name="wt-portao"]')) return;
    const forcar = /[?&]embreve\b/.test(location.search);
    let previa = false;
    try {
      if (/[?&]versite\b/.test(location.search)) sessionStorage.setItem("wt_previa_aba", "1");
      previa = localStorage.getItem("wt_previa") === "1" || sessionStorage.getItem("wt_previa_aba") === "1";
    } catch (e) {}
    if (forcar || (WT.config.siteLiberado === false && !previa)) mostrarEmBreve();
    else esconderEmBreve();
  }
  function alvoEmBreve() {
    const [a] = WT.evento.data.split("-").map(Number);
    // dia 00: conta até o começo de abril; senão, até o dia marcado
    return WT.config.dia === 0 ? new Date(a, 3, 1) : new Date(a, 3, WT.config.dia);
  }
  /* A tela Em breve tem quatro cenas que se revezam, separadas pela transição de quadrinho:
     1. WorkTech em breve, com o contador (12 s)
     2. Como funciona a visita, em 4 passos, com o mapa da quadra em segredo (10 s)
     3. Participe do WorkTech (10 s)
     4. Venha ver de perto, testar e aprender, com o contador e os botões ainda trancados (12 s) */
  const TEMPOS_CENA = window.WT_TESTE_TEMPOS || [12000, 10000, 10000, 12000];
  const CELULAR = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="0"/><path d="M11 18h2"/></svg>';
  const SETA = '<svg class="eb-seta" viewBox="0 0 24 44" width="24" height="44" aria-hidden="true"><g class="eb-seta-sombra"><path d="M12 40V6M4 14l8-8 8 8"/></g><path d="M12 40V6M4 14l8-8 8 8"/></svg>';
  const cadeado = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="0"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  let cenaAtual = 1, relogioCena = 0, trocando = false;
  function mostrarEmBreve() {
    document.documentElement.classList.add("em-breve-ativo");
    let tela = $("#em-breve");
    if (!tela) {
      tela = document.createElement("div");
      tela.id = "em-breve"; tela.setAttribute("role", "dialog"); tela.setAttribute("aria-label", "WorkTech em breve");
      tela.dataset.cena = "1";
      tela.innerHTML =
        '<div class="eb-cena eb-miolo" data-n="1">' +
        '<img src="img/logo-plano.png" alt="Colégio Plano" width="262" height="102">' +
        '<p class="eb-turmas"><span>Curso Técnico em Informática</span><i aria-hidden="true"> | </i><span>Turmas 07 - 08 - 09</span></p>' +
        '<h1>Work<span>Tech</span></h1>' +
        '<p class="eb-selo eb-anim" data-texto="Em breve">Em breve</p>' +
        '<p class="eb-texto">Um projeto de tecnologia dentro do Colégio Plano. Na quadra, os alunos do Curso Técnico em Informática vão montar 9 estandes para mostrar, de perto, a história dos computadores, redes, programação, bancos de dados, segurança, realidade virtual e inteligência artificial. Vai ter atividades para testar, passaporte para carimbar, parede de depoimentos e sorteio de brindes</p>' +
        '<div class="eb-contador" aria-live="off"><div><b id="eb-d" data-u="d">0</b><span>dias</span></div><div><b id="eb-h" data-u="h">00</b><span>horas</span></div><div><b id="eb-m" data-u="m">00</b><span>minutos</span></div><div><b id="eb-s" data-u="s">00</b><span>segundos</span></div>' +
        '<button type="button" class="eb-recarregar" id="eb-recarregar" hidden title="Recarregar a página para ver se o site já foi liberado" aria-label="Recarregar a página"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg><span>recarregar</span></button></div>' +
        '<p class="eb-local">Na quadra do Colégio Plano</p>' +
        '<p class="eb-data eb-anim" id="eb-data"></p>' +
        "</div>" +
        '<div class="eb-cena eb-passos" data-n="2" hidden>' +
        "<h2>Como funciona a visita</h2>" +
        '<div class="eb-passos-corpo">' +
        '<ol class="eb-passos-lista">' +
        "<li><b>1</b><div><h3>Siga os números</h3><p>O percurso começa no Estande 01 e termina no 09, em forma de U pela quadra</p></div></li>" +
        "<li><b>2</b><div><h3>Veja e teste</h3><p>Em cada estande os alunos mostram equipamentos e propõem uma atividade rápida</p></div></li>" +
        "<li><b>3</b><div><h3>Participe das dinâmicas</h3><p>Entre nas atividades do dia e concorra a brindes</p></div></li>" +
        "<li><b>4</b><div><h3>Carimbe o passaporte</h3><p>Marque cada estande visitado e complete o percurso</p></div></li>" +
        "</ol>" +
        '<figure class="eb-mapa"><div class="eb-mapa-segredo">' + mapaSecreto() + "</div></figure>" +
        "</div></div>" +
        '<div class="eb-cena eb-c2" data-n="3" hidden>' +
        '<div class="eb-c2-cab"><h2>Participe do WorkTech</h2><p class="eb-celular">' + CELULAR + '<span><b>Abra no celular durante a visita</b> No dia do evento, tudo isso vai funcionar direto no seu telefone</span></p></div>' +
        '<div class="eb-cartoes">' +
        '<div class="eb-cartao principal"><h3>Passaporte</h3><p>Carimbe cada estande, veja no mapa o que falta e baixe a imagem para compartilhar</p></div>' +
        '<div class="eb-cartao principal"><h3>Parede de depoimentos</h3><p>Terminou o percurso? Conte o que você mais gostou no WorkTech</p></div>' +
        '<div class="eb-cartao principal"><h3>Sorteio de brindes</h3><p>Faça a sua inscrição e acompanhe os sorteados</p></div>' +
        "</div>" +
        "</div>" +
        '<div class="eb-cena eb-c3" data-n="4" hidden>' +
        "<h2>Venha ver de perto, testar e aprender!</h2>" +
        '<p class="eb-quando"><span id="eb-dia"></span>, na quadra do Colégio Plano</p>' +
        '<div class="eb-contador eb-contador-c4" aria-live="off"><div><b data-u="d">0</b><span>dias</span></div><div><b data-u="h">00</b><span>horas</span></div><div><b data-u="m">00</b><span>minutos</span></div><div><b data-u="s">00</b><span>segundos</span></div>' +
        '<button type="button" class="eb-recarregar" hidden title="Recarregar a página para ver se o site já foi liberado" aria-label="Recarregar a página"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg><span>recarregar</span></button></div>' +
        '<div class="eb-acoes">' +
        '<button type="button" class="botao claro" id="eb-ver-estandes" data-previa="estandes">' + cadeado + "Ver os estandes</button>" +
        '<button type="button" class="botao eb-escuro" id="eb-ver-apresentacao" data-previa="apresentacao">' + cadeado + "Ver a apresentação</button>" +
        '<button type="button" class="botao claro" id="eb-abrir-passaporte" data-previa="passaporte">' + cadeado + "Abrir o passaporte</button>" +
        '<span class="eb-seta-lugar" data-seta="estandes">' + SETA + '</span><span class="eb-seta-lugar" data-seta="apresentacao">' + SETA + '</span><span class="eb-seta-lugar" data-seta="passaporte">' + SETA + "</span>" +
        '<p class="eb-logo" id="eb-logo"><span class="eb-logo-texto eb-anim" data-texto="Logo estará disponível para visualização com um clique">Logo estará disponível para visualização com um clique</span></p>' +
        "</div>" +
        "</div>" +
        '<aside class="eb-qr" aria-label="QR Code e compartilhar o site"><img src="img/qrcode.svg" alt="QR Code para abrir o site do WorkTech" width="120" height="120"><span class="eb-qr-txt">' +
        '<span class="eb-qr-site">' + esc(WT.evento.siteCurto || "") + '</span><button type="button" class="eb-qr-comp" id="eb-compartilhar" aria-label="Compartilhe com um amigo">' + (window.WT_ICO_COMP || "") + "<span>Compartilhe com um amigo</span></button></span></aside>";
      document.body.appendChild(tela);
      $$(".eb-recarregar", tela).forEach((b) => b.addEventListener("click", () => location.reload()));
      $("#eb-compartilhar", tela).addEventListener("click", () => window.compartilharSite && window.compartilharSite());
      $$("[data-previa]", tela).forEach((b) => b.addEventListener("click", () => { if (b.getAttribute("aria-disabled") !== "true") abrirJanela(b.dataset.previa); }));
      cenaAtual = 1; trocando = false;
      agendarCena();
    }
    const dois = (n) => String(n).padStart(2, "0");
    const atualizar = () => {
      const falta = Math.max(0, alvoEmBreve() - new Date());
      const seg = Math.floor(falta / 1000);
      // os dois contadores (cena 1 e cena 4) mostram o mesmo tempo
      const v = { d: Math.floor(seg / 86400), h: dois(Math.floor(seg % 86400 / 3600)), m: dois(Math.floor(seg % 3600 / 60)), s: dois(seg % 60) };
      $$("#em-breve [data-u]").forEach((b) => { b.textContent = v[b.dataset.u]; });
      // contagem zerada: o botão de recarregar pulsa, convidando a conferir se o site abriu
      $$("#em-breve .eb-recarregar").forEach((b) => b.classList.toggle("eb-zerado", falta === 0));
    };
    $$(".eb-recarregar", tela).forEach((b) => { b.hidden = !WT.config.botaoRecarregar; });
    // cada botão da cena 4 só abre quando a moderação libera
    [["#eb-ver-estandes", WT.config.previaEstandes], ["#eb-ver-apresentacao", WT.config.previaApresentacao], ["#eb-abrir-passaporte", WT.config.previaPassaporte]].forEach(([id, livre]) => {
      const b = $(id);
      b.setAttribute("aria-disabled", livre ? "false" : "true");
      b.tabIndex = livre ? 0 : -1;
      b.classList.toggle("trancado", !livre);
      b.title = livre ? "" : "Disponível em breve";
    });
    // o aviso e as setas só aparecem para os botões ainda trancados
    $("#eb-logo").hidden = WT.config.previaEstandes && WT.config.previaPassaporte && WT.config.previaApresentacao;
    $('[data-seta="estandes"]').classList.toggle("sumida", WT.config.previaEstandes);
    $('[data-seta="apresentacao"]').classList.toggle("sumida", WT.config.previaApresentacao);
    $('[data-seta="passaporte"]').classList.toggle("sumida", WT.config.previaPassaporte);
    tela.classList.toggle("com-recarregar", !!WT.config.botaoRecarregar);
    // data no formato 26/04/2027 (00/04/2027 enquanto o dia não foi definido)
    const ano = WT.evento.data.split("-")[0];
    const elData = $("#eb-data");
    const textoData = dois(WT.config.dia) + "/04/" + ano;
    if (elData.dataset.texto !== textoData) { elData.dataset.texto = textoData; elData.textContent = textoData; }
    $("#eb-dia").textContent = dois(WT.config.dia) + " de abril";
    clearInterval(relogioEmBreve); atualizar(); relogioEmBreve = setInterval(atualizar, 1000);
    if (cenaAtual === 1) animarEmBreve();
  }

  /* Mapa da quadra "em segredo": o percurso aparece, mas os números viram "?"
     e os nomes dos estandes ficam desfocados, para não dar spoiler */
  function mapaSecreto() {
    return mapaPercurso()
      .replace('aria-label="Percurso em U na quadra: começa no estande 1 e termina no 9">', 'aria-label="Mapa da quadra, em segredo até o evento"><defs><filter id="eb-segredo" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="5"/></filter></defs>')
      .replace(/<text class="(rot[^"]*)"/g, '<text class="$1" filter="url(#eb-segredo)"')
      .replace(/(<text class="num"[^>]*>)\d+(<\/text>)/g, "$1?$2");
  }

  /* Janelas das prévias (abertas pelos botões liberados na cena 4). Enquanto uma janela
     está aberta, as cenas param de trocar; ao fechar, o revezamento continua. */
  let paradaPassaporte = [];
  function carregarScript(src, pronto) {
    return new Promise((ok) => {
      if (pronto()) return ok();
      const sc = document.createElement("script"); sc.src = src; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc);
    });
  }
  function abrirJanela(tipo) {
    const tela = $("#em-breve");
    if (!tela || $(".eb-janela", tela)) return;
    clearTimeout(relogioCena);
    const j = document.createElement("div");
    j.className = "eb-janela"; j.setAttribute("role", "dialog"); j.setAttribute("aria-modal", "true");
    j.innerHTML = '<div class="eb-janela-caixa eb-j-' + tipo + '"><button type="button" class="eb-fechar" aria-label="Fechar">Fechar <span aria-hidden="true">×</span></button><div class="eb-janela-miolo"></div></div>';
    tela.appendChild(j);
    const miolo = $(".eb-janela-miolo", j);
    const fechar = () => {
      paradaPassaporte.forEach(clearTimeout); paradaPassaporte = [];
      document.removeEventListener("keydown", tecla);
      j.remove(); agendarCena();
      const volta = $({ estandes: "#eb-ver-estandes", apresentacao: "#eb-ver-apresentacao" }[tipo] || "#eb-abrir-passaporte"); if (volta) volta.focus();
    };
    const tecla = (ev) => { if (ev.key === "Escape") fechar(); };
    document.addEventListener("keydown", tecla);
    $(".eb-fechar", j).addEventListener("click", fechar);
    j.addEventListener("click", (ev) => { if (ev.target === j) fechar(); });
    if (tipo === "estandes") janelaEstandes(miolo); else if (tipo === "apresentacao") janelaApresentacao(miolo); else janelaPassaporte(miolo);
    $(".eb-fechar", j).focus();
  }

  function janelaEstandes(miolo) {
    miolo.innerHTML = '<p class="eb-j-selo">Em breve</p><h2>O percurso do WorkTech</h2><p class="eb-j-sub">Nove estandes em U pela quadra. Toque em um número para uma pista do que vem por aí</p>' +
      '<div class="eb-j-mapa">' + mapaPercurso({ pistas: true }) + '<div class="eb-balao" role="status" hidden></div></div>';
    const caixa = $(".eb-j-mapa", miolo), balao = $(".eb-balao", miolo);
    const mostrar = (gEl) => {
      const n = Number(gEl.dataset.n), e = WT.estandes.find((x) => x.n === n);
      $$(".parada-g", caixa).forEach((x) => x.classList.toggle("ativa", x === gEl));
      balao.innerHTML = "<small>Estande " + String(n).padStart(2, "0") + "</small><b>" + esc(e.curto) + "</b><span>" + esc((WT.pistas || {})[n] || "") + "</span>";
      balao.hidden = false;
      const c = gEl.querySelector(".parada").getBoundingClientRect(), r = caixa.getBoundingClientRect();
      const larg = balao.offsetWidth, alt = balao.offsetHeight;
      let x = c.left + c.width / 2 - r.left - larg / 2;
      x = Math.max(6, Math.min(r.width - larg - 6, x));
      let y = c.top - r.top - alt - 12, embaixo = false;
      if (y < 4) { y = c.bottom - r.top + 12; embaixo = true; }
      balao.style.left = x + "px"; balao.style.top = y + "px";
      balao.style.setProperty("--seta", (c.left + c.width / 2 - r.left - x) + "px");
      balao.classList.toggle("embaixo", embaixo);
      balao.classList.remove("pop"); void balao.offsetWidth; balao.classList.add("pop");
    };
    caixa.addEventListener("click", (ev) => {
      const gEl = ev.target.closest(".parada-g");
      if (gEl) mostrar(gEl); else if (!ev.target.closest(".eb-balao")) { balao.hidden = true; $$(".parada-g", caixa).forEach((x) => x.classList.remove("ativa")); }
    });
    caixa.addEventListener("keydown", (ev) => { const gEl = ev.target.closest(".parada-g"); if (gEl && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); mostrar(gEl); } });
  }

  /* A apresentação é o próprio modo telão, numa moldura 16:9 dentro da janela */
  function janelaApresentacao(miolo) {
    miolo.innerHTML = '<p class="eb-j-selo">Em breve</p><h2>A apresentação do WorkTech</h2><p class="eb-j-sub">É o que vai passar no telão da quadra no dia do evento</p>' +
      '<p class="eb-vire"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="0"/><path d="M3 9a9 9 0 0 1 4-6M21 15a9 9 0 0 1-4 6"/></svg>Vire o celular na horizontal para ver melhor</p>' +
      '<div class="eb-j-tela"><iframe src="telao.html?embutido" title="Apresentação do WorkTech" allow="fullscreen" allowfullscreen></iframe></div>';
  }

  function janelaPassaporte(miolo) {
    miolo.innerHTML = '<div class="eb-pp">' +
      '<figure class="eb-pp-fone"><div class="story" id="eb-story"></div><figcaption>Assim o seu passaporte fica nos stories</figcaption></figure>' +
      '<div class="eb-pp-texto"><p class="eb-j-selo">Em breve</p><h2>Seu passaporte do WorkTech</h2>' +
      "<p>No dia do evento, marque cada estande que você visitar, coloque o seu nome e baixe a imagem do seu passaporte. Depois é só compartilhar no Instagram, no WhatsApp e nas suas redes sociais</p>" +
      '<div class="eb-pp-demo" aria-hidden="true"><div class="eb-pp-carimbos">' + WT.estandes.map((e) => "<span data-c=\"" + e.n + "\">" + e.n + "</span>").join("") + "</div>" +
      '<div class="eb-pp-linha"><span class="eb-pp-nome"><i></i></span><span class="eb-pp-baixar">Baixar meu passaporte</span></div>' +
      '<span class="eb-pp-dedo"></span></div>' +
      '<p class="eb-pp-passo" aria-live="polite"></p></div></div>';
    const fone = $("#eb-story", miolo), demo = $(".eb-pp-demo", miolo), dedo = $(".eb-pp-dedo", miolo);
    const nomeEl = $(".eb-pp-nome i", miolo), baixar = $(".eb-pp-baixar", miolo), passo = $(".eb-pp-passo", miolo);
    const NOME = "Seu nome";
    let vis = [];
    const pintar = () => { if (window.PassaporteImg) PassaporteImg.story(fone, vis, nomeEl.textContent); };
    const apontar = (alvo) => {
      const a = alvo.getBoundingClientRect(), d = demo.getBoundingClientRect();
      dedo.style.transform = "translate(" + (a.left - d.left + a.width / 2) + "px," + (a.top - d.top + a.height / 2) + "px)";
      dedo.classList.remove("toque"); void dedo.offsetWidth; dedo.classList.add("toque");
    };
    const depois = (ms, f) => { paradaPassaporte.push(setTimeout(f, ms)); };
    const calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rodada = () => {
      vis = []; nomeEl.textContent = ""; baixar.classList.remove("pronto");
      $$("[data-c]", demo).forEach((c) => c.classList.remove("feito"));
      passo.textContent = "1. Passou por um estande? Toque no número dele";
      pintar();
      let t = 500;
      WT.estandes.forEach((e) => {
        const n = e.n;
        depois(t, () => apontar($('[data-c="' + n + '"]', demo)));
        depois(t + 320, () => { $('[data-c="' + n + '"]', demo).classList.add("feito"); vis = vis.concat(n); pintar(); });
        t += 720;
      });
      depois(t, () => { passo.textContent = "2. Coloque o seu nome na imagem"; apontar($(".eb-pp-nome", demo)); });
      t += 400;
      Array.from(NOME).forEach((ch, i) => { depois(t + i * 120, () => { nomeEl.textContent = NOME.slice(0, i + 1); }); });
      t += NOME.length * 120 + 150;
      depois(t, pintar);
      depois(t + 400, () => { passo.textContent = "3. Baixe a imagem e compartilhe nas suas redes"; apontar(baixar); baixar.classList.add("pronto"); });
      depois(t + 3600, rodada);
    };
    carregarScript("js/logo64.js", () => window.WT_LOGO || window.PassaporteImg)
      .then(() => carregarScript("js/passaporte_img.js", () => window.PassaporteImg))
      .then(() => (window.PassaporteImg ? PassaporteImg.pronto : null))
      .then(() => {
        if (!miolo.isConnected) return;
        if (calmo) {
          vis = WT.estandes.map((e) => e.n); nomeEl.textContent = NOME; baixar.classList.add("pronto");
          $$("[data-c]", demo).forEach((c) => c.classList.add("feito"));
          passo.textContent = "Marque os estandes, coloque o seu nome e baixe a imagem para compartilhar";
          pintar(); return;
        }
        rodada();
      });
  }

  function agendarCena() {
    clearTimeout(relogioCena);
    if ($("#em-breve .eb-janela")) return; // uma prévia aberta segura a cena
    relogioCena = setTimeout(() => {
      if (!$("#em-breve")) return;
      const proxima = cenaAtual % TEMPOS_CENA.length + 1;
      falha(() => trocarCena(proxima), agendarCena);
    }, TEMPOS_CENA[cenaAtual - 1]);
  }
  function trocarCena(n) {
    const tela = $("#em-breve");
    if (!tela) return;
    cenaAtual = n; tela.dataset.cena = String(n);
    $$(".eb-cena", tela).forEach((c) => { c.hidden = Number(c.dataset.n) !== n; });
    tela.scrollTop = 0;
    animarEmBreve(true);
  }

  /* Transição no estilo dos quadrinhos (Aranhaverso): uma onda de pontos de retícula
     cobre a tela na diagonal, a cena troca por baixo e os pontos encolhem revelando a próxima.
     Os quadros são desenhados a 12 por segundo, de propósito, para dar o movimento "cortado".
     Cada ponto tem uma sombra azul deslocada, como impressão fora de registro. Menos de 1 segundo. */
  function falha(trocar, fim) {
    const tela = $("#em-breve");
    const calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!tela || trocando) return;
    if (calmo || document.hidden) {
      tela.classList.add("eb-esmaecer");
      setTimeout(() => { trocar(); tela.classList.remove("eb-esmaecer"); fim(); }, 350);
      return;
    }
    trocando = true;
    const W = window.innerWidth, H = window.innerHeight;
    const passo = W < 600 ? 16 : 22, raioMax = passo * 0.76;
    const cv = document.createElement("canvas");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.className = "eb-pixels"; cv.width = W * dpr; cv.height = H * dpr;
    tela.appendChild(cv);
    const g = cv.getContext("2d"); g.scale(dpr, dpr);
    const pontos = [];
    for (let y = passo / 2, lin = 0; y < H + passo; y += passo * 0.87, lin++) {
      for (let x = (lin % 2 ? passo / 2 : 0); x < W + passo; x += passo) {
        pontos.push([x, y, x / W * 0.62 + y / H * 0.38]); // posição na diagonal (0 a 1)
      }
    }
    const suave = (t) => 1 - Math.pow(1 - t, 3);
    const desenhar = (p, entrando) => {
      g.clearRect(0, 0, W, H);
      const raios = pontos.map(([, , d]) => {
        const local = Math.max(0, Math.min(1, p * 1.6 - d * 0.6));
        return raioMax * (entrando ? 1 - suave(local) : suave(local));
      });
      // primeiro a cópia azul deslocada, depois o ponto escuro por cima
      [["#2f63e0", 3, 2], ["#060a16", 0, 0]].forEach(([cor, dx, dy]) => {
        g.fillStyle = cor; g.beginPath();
        pontos.forEach(([x, y], k) => { const r = raios[k]; if (r > .4) { g.moveTo(x + dx + r, y + dy); g.arc(x + dx, y + dy, r, 0, Math.PI * 2); } });
        g.fill();
      });
    };
    tela.classList.add("eb-falhando");
    const FASE = 480, QUADRO = 1000 / 12;
    let inicio = 0, ultimo = -1, entrando = false;
    const quadro = (t) => {
      if (!inicio) inicio = t;
      const n = Math.floor((t - inicio) / QUADRO); // só redesenha em quadros de 12 por segundo
      const p = Math.min(1, n * QUADRO / FASE);
      if (n !== ultimo) { ultimo = n; desenhar(p, entrando); }
      if (p < 1) { requestAnimationFrame(quadro); return; }
      if (!entrando) {
        g.fillStyle = "#060a16"; g.fillRect(0, 0, W, H);
        trocar(); entrando = true; inicio = 0; ultimo = -1;
        requestAnimationFrame(quadro); return;
      }
      cv.remove(); tela.classList.remove("eb-falhando"); trocando = false; fim();
    };
    requestAnimationFrame(quadro);
  }

  /* Animação: as letras aparecem primeiro como 0 e 1 e vão se "decodificando",
     como o computador traduzindo o binário. Roda ao entrar na cena 1 e no meio dela. */
  let animEmBreve = 0;
  function decodificar(el) {
    if (!el.offsetParent) return;
    const final = el.dataset.texto, fixos = /[ \/]/;
    el.style.width = ""; el.textContent = final;
    el.style.width = Math.ceil(el.getBoundingClientRect().width) + "px"; // não "pula" de largura durante a troca
    const total = 22; let quadro = 0;
    const passo = () => {
      quadro++;
      const pronto = Math.floor(final.length * quadro / total);
      el.textContent = Array.from(final).map((c, i) => i < pronto || fixos.test(c) ? c : (Math.random() < .5 ? "0" : "1")).join("");
      if (quadro < total) setTimeout(passo, 55); else el.textContent = final;
    };
    passo();
  }
  function animarEmBreve(agora) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rodada = () => {
      if (!$("#em-breve")) { pararAnimacao(); return; }
      // só os selos da cena que está na tela (escondidos não têm largura para medir)
      $$("#em-breve .eb-cena:not([hidden]) .eb-anim").forEach((el, i) => setTimeout(() => decodificar(el), i * 450));
    };
    if (animEmBreve && !agora) return;
    pararAnimacao(); rodada(); animEmBreve = setInterval(rodada, 6000);
    agendarPico();
  }

  /* Mini bugs no estilo Aranhaverso enquanto a cena está parada: de vez em quando
     (a cada 2 a 4,5 segundos) a tela dá um "pico" de um quinto de segundo, com as cores
     um pouco fora de registro e uma faixa de retícula. Sutil, sem trocar nada. */
  let relogioPico = 0;
  function agendarPico() {
    clearTimeout(relogioPico);
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    relogioPico = setTimeout(() => {
      const tela = $("#em-breve");
      if (!tela) return;
      if (!trocando && !$(".eb-janela", tela) && !document.hidden) {
        tela.style.setProperty("--pico-y", Math.round(10 + Math.random() * 75) + "%");
        tela.style.setProperty("--pico-x", (Math.random() < .5 ? -1 : 1) * (2 + Math.round(Math.random() * 2)) + "px");
        tela.classList.remove("eb-pico"); void tela.offsetWidth; tela.classList.add("eb-pico");
        setTimeout(() => tela.classList.remove("eb-pico"), 260);
      }
      agendarPico();
    }, 2000 + Math.random() * 2500);
  }
  function pararAnimacao() { clearInterval(animEmBreve); animEmBreve = 0; }
  function pararTudo() { pararAnimacao(); clearTimeout(relogioPico); }

  function esconderEmBreve() {
    clearInterval(relogioEmBreve); clearTimeout(relogioCena); pararTudo(); trocando = false;
    paradaPassaporte.forEach(clearTimeout); paradaPassaporte = [];
    document.documentElement.classList.remove("em-breve-ativo");
    const tela = $("#em-breve"); if (tela) tela.remove();
  }
  window.aplicarConfigWT = aplicarConfig;
  aplicarConfig(ler("config", {}));
  const fbc = WT.firebase;
  if (fbc && fbc.apiKey && window.fetch) {
    const url = "https://firestore.googleapis.com/v1/projects/" + fbc.projectId + "/databases/(default)/documents/config/site?key=" + fbc.apiKey;
    fetch(url).then((r) => (r.status === 404 ? { fields: {} } : r.ok ? r.json() : Promise.reject(r.status))).then((j) => {
      const f = j.fields || {}, c = {};
      if (f.dia) c.dia = Number(f.dia.integerValue !== undefined ? f.dia.integerValue : f.dia.doubleValue);
      if (f.montagemVisivel) c.montagemVisivel = f.montagemVisivel.booleanValue;
      if (f.perguntasVisiveis) c.perguntasVisiveis = f.perguntasVisiveis.booleanValue;
      if (f.siteLiberado) c.siteLiberado = f.siteLiberado.booleanValue;
      if (f.botaoRecarregar) c.botaoRecarregar = f.botaoRecarregar.booleanValue;
      if (f.modeloPassaporte) c.modeloPassaporte = f.modeloPassaporte.stringValue;
      if (f.previaEstandes) c.previaEstandes = f.previaEstandes.booleanValue;
      if (f.previaPassaporte) c.previaPassaporte = f.previaPassaporte.booleanValue;
      if (f.previaApresentacao) c.previaApresentacao = f.previaApresentacao.booleanValue;
      if (f.minigames && f.minigames.mapValue) { c.minigames = {}; const m = f.minigames.mapValue.fields || {}; Object.keys(m).forEach((k) => { c.minigames[k] = m[k].booleanValue; }); }
      guardar("config", c); aplicarConfig(c);
    }).catch(() => { /* sem internet: fica a cópia guardada */ });
  }

  // Ano no rodapé
  $$("[data-ano]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
