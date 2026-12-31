/* WorkTech | atividades interativas */
(function () {
  "use strict";

  const semAcento = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");

  /* =========================================================
     1. NOME EM BINÁRIO (imagem para baixar ou imprimir)
     ========================================================= */
  const nomeBin = $("#nome-bin");
  let caixa = "ini"; // padrão: iniciais maiúsculas (Luiz Fernando); os botões trocam para tudo minúsculo ou tudo maiúsculo
  const paraBin = (ch) => ch.charCodeAt(0).toString(2).padStart(8, "0");
  const realce = (b) => b.replace(/1/g, "<i>1</i>");
  const logoImg = new Image();
  logoImg.src = window.WT_LOGO || "img/logo-plano.png";

  function textoLimpo() {
    let t = semAcento(nomeBin.value).replace(/[^A-Za-z0-9 ]/g, "").replace(/\s+/g, " ").trim() || "worktech";
    if (caixa === "mai") return t.toUpperCase();
    t = t.toLowerCase();
    // iniciais: primeira letra de cada palavra maiúscula (Luiz Fernando)
    return caixa === "ini" ? t.replace(/(^| )([a-z])/g, (m, a, l) => a + l.toUpperCase()) : t;
  }

  // Desenha a imagem 1080 x 1350 (formato bom para celular)
  function desenharImagem(t) {
    const W = 1080, H = 1350, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    g.fillStyle = "#050608"; g.fillRect(0, 0, W, H);
    let rad = g.createRadialGradient(W * .85, H * .12, 20, W * .85, H * .12, 700);
    rad.addColorStop(0, "rgba(47,99,224,.45)"); rad.addColorStop(1, "rgba(47,99,224,0)");
    g.fillStyle = rad; g.fillRect(0, 0, W, H);
    rad = g.createRadialGradient(0, H, 20, 0, H, 600);
    rad.addColorStop(0, "rgba(11,42,111,.7)"); rad.addColorStop(1, "rgba(11,42,111,0)");
    g.fillStyle = rad; g.fillRect(0, 0, W, H);
    // linhas de circuito
    g.strokeStyle = "rgba(47,99,224,.25)"; g.lineWidth = 3;
    [[0, 230, 180, 230, 230, 280], [W, 300, 900, 300, 860, 340], [0, 1180, 140, 1180, 180, 1140], [W, 1100, 940, 1100, 900, 1060]].forEach((l) => {
      g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.lineTo(l[4], l[5]); g.stroke();
      g.fillStyle = "rgba(47,99,224,.6)"; g.beginPath(); g.arc(l[4], l[5], 7, 0, 7); g.fill();
    });
    if (logoImg.complete && logoImg.naturalWidth) {
      const lw = 330, lh = lw * logoImg.naturalHeight / logoImg.naturalWidth;
      g.drawImage(logoImg, (W - lw) / 2, 60, lw, lh);
    }
    g.textAlign = "center"; g.fillStyle = "#aab3c5";
    g.font = "500 34px Archivo, 'Segoe UI', sans-serif";
    g.fillText("Assim o computador escreve", W / 2, 260);
    // nome grande, ajustado à largura
    let tam = 120;
    g.font = "800 " + tam + "px Archivo, 'Segoe UI', sans-serif";
    while (g.measureText(t).width > W - 140 && tam > 50) { tam -= 4; g.font = "800 " + tam + "px Archivo, 'Segoe UI', sans-serif"; }
    g.fillStyle = "#ffffff"; g.fillText(t, W / 2, 260 + 30 + tam);
    // códigos: uma ou duas colunas
    const letras = Array.from(t), duas = letras.length > 8;
    const porCol = duas ? Math.ceil(letras.length / 2) : letras.length;
    const topo = 260 + 30 + tam + 70, base = 1150;
    const curto = letras.length <= 6; // nomes curtos ganham letras maiores
    const passo = Math.min(curto ? 120 : 86, (base - topo) / porCol);
    const fonte = Math.min(curto ? 76 : 54, passo * .66);
    const colX = duas ? [W * .27, W * .73] : [W / 2];
    letras.forEach((ch, i) => {
      const col = duas ? Math.floor(i / porCol) : 0, lin = duas ? i % porCol : i;
      const cx = colX[col], y = topo + lin * passo + fonte;
      const cod = paraBin(ch);
      g.font = "700 " + fonte + "px 'JetBrains Mono', Consolas, monospace";
      const larg = g.measureText("0").width;
      g.font = "800 " + fonte + "px Archivo, 'Segoe UI', sans-serif";
      const vao = g.measureText("W").width + larg * .7; // espaço da letra mais larga
      const totalW = vao + larg * 8;
      let x = cx - totalW / 2;
      g.textAlign = "left";
      g.fillStyle = "#ffffff"; g.font = "800 " + fonte + "px Archivo, 'Segoe UI', sans-serif";
      g.fillText(ch === " " ? "·" : ch, x, y);
      x += vao;
      g.font = "700 " + fonte + "px 'JetBrains Mono', Consolas, monospace";
      for (const d of cod) { g.fillStyle = d === "1" ? "#5b8cff" : "#ffffff"; /* 1 azul, 0 branco: os dois bem visíveis no preto */ g.fillText(d, x, y); x += larg; }
    });
    // rodapé
    g.textAlign = "center";
    g.font = "800 64px Archivo, 'Segoe UI', sans-serif";
    const w1 = g.measureText("Work").width, w2 = g.measureText("Tech").width, x0 = W / 2 - (w1 + w2) / 2;
    g.textAlign = "left"; g.fillStyle = "#ffffff"; g.fillText("Work", x0, 1240); g.fillStyle = "#2f63e0"; g.fillText("Tech", x0 + w1, 1240);
    g.textAlign = "center"; g.fillStyle = "#aab3c5"; g.font = "500 28px Archivo, 'Segoe UI', sans-serif";
    g.fillText("Colégio Plano · Curso Técnico em Informática", W / 2, 1295);
    return c;
  }

  let imagemAtual = "", ultimo = "";
  function desenharBin() {
    const t = textoLimpo();
    // só as letras novas ganham animação
    let igual = 0;
    while (igual < t.length && igual < ultimo.length && t[igual] === ultimo[igual]) igual++;
    ultimo = t;
    $("#letras").innerHTML = Array.from(t).map((ch, i) =>
      '<div class="letra' + (i >= igual ? " nova" : "") + '"><b>' + (ch === " " ? "&nbsp;" : esc(ch)) + "</b><small>" + (ch === " " ? "espaço" : "número " + ch.charCodeAt(0)) + "</small><code>" + realce(paraBin(ch)) + "</code></div>").join("");
    $("#dica-nome").textContent = nomeBin.value.trim() ? "Toque em Baixar imagem para guardar o seu nome em binário." : "Enquanto o campo está vazio, aparece o exemplo worktech.";
    // curiosidade: maiúscula e minúscula mudam só um bit
    const letra = Array.from(t).find((c) => /[a-z]/i.test(c));
    if (letra) {
      const mi = letra.toLowerCase(), ma = letra.toUpperCase();
      $("#curiosidade").innerHTML = "Repare: <b>" + esc(mi) + "</b> é <code>" + realce(paraBin(mi)) + "</code> e <b>" + esc(ma) + "</b> é <code>" + realce(paraBin(ma)) +
        "</code>. Entre minúscula e maiúscula, só o terceiro dígito muda. Ele vale 32, a diferença entre os números " + mi.charCodeAt(0) + " e " + ma.charCodeAt(0) + ".";
    }
    try { imagemAtual = desenharImagem(t).toDataURL("image/png"); $("#img-bin").src = imagemAtual; }
    catch (e) { imagemAtual = ""; }
  }
  function desenharTabela() {
    const MAI = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", MIN = "abcdefghijklmnopqrstuvwxyz";
    const letras = caixa === "mai" ? MAI : caixa === "ini" ? MAI + MIN : MIN;
    $("#titulo-tabela").textContent = caixa === "ini" ? "Ver a tabela de conversão de A a Z e de a a z" : "Ver a tabela de conversão de " + letras[0] + " a " + letras[25];
    $("#tabela-bin").innerHTML = letras.split("").map((l) => "<span><b>" + l + "</b>" + paraBin(l) + "</span>").join("");
  }
  // tocar no botão já ativo volta para o padrão (iniciais maiúsculas)
  $$("[data-caixa]").forEach((b) => b.addEventListener("click", () => {
    caixa = caixa === b.dataset.caixa ? "ini" : b.dataset.caixa; ultimo = "";
    $$("[data-caixa]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.caixa === caixa ? "true" : "false"));
    nomeBin.dataset.caixaCampo = caixa;
    desenharTabela(); desenharBin();
  }));
  desenharTabela();
  nomeBin.addEventListener("input", desenharBin);
  logoImg.addEventListener("load", desenharBin);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(desenharBin);
  desenharBin();

  const msgBin = $("#msg-bin");
  $("#baixar-bin").addEventListener("click", () => {
    if (!imagemAtual) return;
    const a = document.createElement("a");
    a.href = imagemAtual; a.download = "nome_em_binario_" + textoLimpo().replace(/ /g, "_").toLowerCase() + ".png";
    document.body.appendChild(a); a.click(); a.remove();
    msgBin.className = "msg"; msgBin.textContent = "Se o download não começar, toque e segure na imagem para salvar.";
  });
  $("#imprimir").addEventListener("click", () => {
    try { window.print(); } catch (e) { msgBin.textContent = "A impressão não está disponível nesta janela."; }
  });
  $("#copiar-bin").addEventListener("click", async () => {
    const codigo = Array.from(textoLimpo()).map(paraBin).join(" ");
    try { await navigator.clipboard.writeText(codigo); msgBin.className = "msg ok"; msgBin.textContent = "Código copiado."; }
    catch (e) { msgBin.className = "msg"; msgBin.textContent = codigo; }
  });

  // Desafio ao contrário: decifrar uma palavra em binário
  const PALAVRAS = ["bit", "byte", "rede", "chip", "java", "dados", "mouse", "senha", "cabo", "nuvem", "pixel", "robo", "tela", "wifi", "codigo"];
  let ordemPal = embaralhar(PALAVRAS), posPal = 0, palavra = "", dicas = 0, acertosDec = 0;
  function novaPalavra() {
    palavra = ordemPal[posPal % ordemPal.length]; posPal++; dicas = 0;
    desenharBytes();
    $("#dec-resposta").value = ""; $("#dec-msg").className = "msg"; $("#dec-msg").textContent = acertosDec ? acertosDec + (acertosDec === 1 ? " palavra decifrada." : " palavras decifradas.") : "";
  }
  function desenharBytes() {
    $("#dec-bytes").innerHTML = Array.from(palavra).map((c, i) => '<code class="' + (i < dicas ? "revelado" : "") + '">' + paraBin(c) + (i < dicas ? "<b>" + c + "</b>" : "") + "</code>").join("");
  }
  $("#dec-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const r = semAcento($("#dec-resposta").value).trim().toLowerCase(), msg = $("#dec-msg");
    if (!r) return;
    if (r === palavra) { acertosDec++; dicas = palavra.length; desenharBytes(); msg.className = "msg ok"; msg.textContent = "Isso! A palavra é " + palavra + ". Toque em Outra palavra para continuar."; }
    else { msg.className = "msg erro"; msg.textContent = "Ainda não. Confira letra por letra na tabela" + (r.length !== palavra.length ? ": a palavra tem " + palavra.length + " letras." : "."); }
  });
  $("#dec-dica").addEventListener("click", () => { if (dicas < palavra.length - 1) { dicas++; desenharBytes(); } });
  $("#dec-nova").addEventListener("click", novaPalavra);
  novaPalavra();

  /* =========================================================
     2. ALGORITMO HUMANO (robô no tabuleiro 8 x 6, com repetição)
     ========================================================= */
  const COLS = 8, LINHAS = 6;
  // dir: 0 cima, 1 direita, 2 baixo, 3 esquerda
  // quatro desafios: fácil, médio, difícil e quase impossível
  const NIVEIS = [
    { nome: "Primeiros passos", dif: "fácil", texto: "Leve o robô até o alvo.", ini: [0, 2], dir: 1, alvo: [5, 2], paredes: [], estrelas: [] },
    { nome: "Desvie da parede", dif: "médio", texto: "A parede está no caminho. Dê a volta nela até o alvo.", ini: [0, 3], dir: 1, alvo: [7, 3], paredes: [[3, 2], [3, 3], [3, 4]], estrelas: [] },
    { nome: "A escada das estrelas", dif: "difícil", texto: "Suba a escada pegando as 3 estrelas. Dica: o mesmo movimento se repete.", ini: [0, 4], dir: 1, alvo: [4, 0], paredes: [[2, 4], [3, 4], [3, 3], [4, 3], [4, 2], [5, 2], [5, 1]], estrelas: [[1, 3], [2, 2], [3, 1]] },
    { nome: "O labirinto", dif: "quase impossível", texto: "Atravesse o labirinto e pegue as 2 estrelas escondidas antes da saída.", ini: [0, 0], dir: 1, alvo: [7, 5],
      paredes: [[3, 0], [0, 1], [1, 1], [3, 1], [5, 1], [6, 1], [5, 2], [1, 3], [2, 3], [3, 3], [5, 3], [7, 3], [3, 4], [0, 5], [1, 5], [3, 5], [4, 5], [5, 5], [6, 5]], estrelas: [[0, 4], [7, 0]] }
  ];
  const ROTULO = { A1: "Ande 1", A2: "Ande 2", A3: "Ande 3", E: "Esquerda", D: "Direita", M: "Meia volta" };
  const ROBO_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 L27 9 H13 Z" fill="#5b8cff"/><rect x="8" y="10" width="24" height="21" rx="6" fill="#fff"/><rect x="11" y="14" width="18" height="10" rx="4" fill="#0b2a6f"/><circle cx="16" cy="19" r="2.6" fill="#8fd3ff"/><circle cx="24" cy="19" r="2.6" fill="#8fd3ff"/><rect x="15" y="26" width="10" height="2" rx="1" fill="#2f63e0"/><rect x="11" y="32" width="6" height="5" rx="1.5" fill="#9db8ff"/><rect x="23" y="32" width="6" height="5" rx="1.5" fill="#9db8ff"/></svg>';
  const ESTRELA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.2 5.8 20.9l1.6-7L2 9.2l7.1-.6z" fill="#ffcf4a" stroke="#fff3c4" stroke-width="1"/></svg>';

  let nivel = 0, programa = [], historico = [], rodando = false, parar = false;
  let feitos = ler("robo_feitos4", {});
  if (typeof feitos !== "object" || !feitos) feitos = {};
  const casas = $("#casas"), camada = $("#camada"), divProg = $("#programa"), msgRobo = $("#msg-robo");
  const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const igual = (a, x, y) => a[0] === x && a[1] === y;
  const ehParede = (x, y) => NIVEIS[nivel].paredes.some((p) => igual(p, x, y));

  /* ----- programa em árvore: comandos simples e blocos de repetição ----- */
  function blocoAberto(lista) {
    // devolve o bloco aberto mais interno, ou null
    for (let i = lista.length - 1; i >= 0; i--) {
      const n = lista[i];
      if (n.t === "R" && n.aberto) return blocoAberto(n.filhos) || n;
    }
    return null;
  }
  function profundidade() { let p = 0, b = programa; for (;;) { const a = b.slice().reverse().find((n) => n.t === "R" && n.aberto); if (!a) return p; p++; b = a.filhos; } }
  function contar(lista) { return lista.reduce((s, n) => s + 1 + (n.t === "R" ? contar(n.filhos) : 0), 0); }
  function salvarHistorico() { historico.push(JSON.stringify(programa)); if (historico.length > 50) historico.shift(); }

  function adicionar(cmd) {
    if (rodando) return;
    if (cmd !== "F" && contar(programa) >= 30) { msgRobo.className = "msg erro"; msgRobo.textContent = "Limite de 30 comandos. Use a repetição para economizar."; return; }
    const alvo = blocoAberto(programa);
    const lista = alvo ? alvo.filhos : programa;
    if (cmd === "F") { if (!alvo) return; salvarHistorico(); alvo.aberto = false; }
    else if (cmd[0] === "R") {
      if (profundidade() >= 2) { msgRobo.className = "msg erro"; msgRobo.textContent = "Dá para colocar no máximo uma repetição dentro de outra."; return; }
      salvarHistorico(); lista.push({ t: "R", n: Number(cmd[1]), filhos: [], aberto: true });
    } else { salvarHistorico(); lista.push({ t: cmd }); }
    desenharPrograma(); prepararTabuleiro();
  }
  function apagar(id) {
    if (rodando) return;
    const partes = id.split(".").map(Number);
    let lista = programa;
    for (let i = 0; i < partes.length - 1; i++) lista = lista[partes[i]].filhos;
    salvarHistorico(); lista.splice(partes[partes.length - 1], 1);
    desenharPrograma(); prepararTabuleiro();
  }
  function htmlNos(lista, pai) {
    return lista.map((n, i) => {
      const id = pai ? pai + "." + i : String(i);
      if (n.t !== "R") return '<button type="button" data-id="' + id + '">' + ROTULO[n.t] + "</button>";
      return '<span class="bloco' + (n.aberto ? " aberto" : "") + '"><button type="button" data-id="' + id + '">Repita ' + n.n + " vezes</button>" +
        htmlNos(n.filhos, id) + (n.aberto && !n.filhos.length ? '<span class="dica">coloque comandos aqui</span>' : "") + "</span>";
    }).join("");
  }
  function desenharPrograma(destaque) {
    divProg.innerHTML = programa.length ? htmlNos(programa, "") : '<span class="dica">Toque nos comandos para montar a sequência.</span>';
    if (destaque !== undefined) { const b = divProg.querySelector('[data-id="' + destaque + '"]'); if (b) b.classList.add("agora"); }
    $("#fechar-rep").disabled = !blocoAberto(programa);
    $("#contador-passos").textContent = contar(programa) + (contar(programa) === 1 ? " comando" : " comandos");
    if (!rodando) $("#executar").classList.toggle("pronto", programa.length > 0 && !blocoAberto(programa));
  }
  // Transforma a árvore em passos simples (A = andar 1 casa)
  function expandir(lista, pai, saida) {
    lista.forEach((n, i) => {
      const id = pai ? pai + "." + i : String(i);
      if (n.t === "R") { for (let k = 0; k < n.n; k++) expandir(n.filhos, id, saida); }
      else if (n.t[0] === "A") { for (let k = 0; k < Number(n.t[1]); k++) saida.push(["A", id]); }
      else saida.push([n.t, id]);
    });
    return saida;
  }

  /* ----- tabuleiro ----- */
  let robo, giro, estrelasPegas;
  function prepararTabuleiro() {
    const n = NIVEIS[nivel];
    let h = "";
    for (let y = 0; y < LINHAS; y++) for (let x = 0; x < COLS; x++) {
      h += '<div class="casa' + (ehParede(x, y) ? " parede" : "") + (igual(n.alvo, x, y) ? " alvo" : "") + '" data-c="' + x + "," + y + '"></div>';
    }
    casas.innerHTML = h;
    camada.innerHTML = n.estrelas.map((s, i) => '<div class="estrela" data-e="' + i + '" style="left:' + s[0] * 12.5 + "%;top:" + s[1] * 100 / 6 + '%">' + ESTRELA_SVG + "</div>").join("") +
      '<div class="robo" id="robo">' + ROBO_SVG + "</div>";
    robo = { x: n.ini[0], y: n.ini[1], dir: n.dir };
    giro = n.dir * 90; estrelasPegas = new Set();
    moverRobo(true);
  }
  function moverRobo(sem) {
    const el = $("#robo");
    if (sem) el.style.transition = "none";
    el.style.left = robo.x * 12.5 + "%"; el.style.top = robo.y * 100 / 6 + "%";
    el.firstChild.style.transform = "rotate(" + giro + "deg)";
    el.style.setProperty("--giro", giro + "deg");
    if (sem) { void el.offsetWidth; el.style.transition = ""; }
  }
  function marcarRastro(x, y) { const c = casas.querySelector('[data-c="' + x + "," + y + '"]'); if (c && !c.classList.contains("alvo")) c.classList.add("rastro"); }

  function desenharNiveis() {
    $("#niveis").innerHTML = NIVEIS.map((n, i) => '<button type="button" data-nivel="' + i + '" aria-pressed="' + (i === nivel) + '">' +
      (feitos[i] ? '<span class="ok" aria-label="concluído">✓</span>' : "") + "Desafio " + (i + 1) + "</button>").join("");
    const n = NIVEIS[nivel];
    $("#missao-titulo").textContent = "Desafio " + (nivel + 1) + ": " + n.nome;
    $("#missao-texto").textContent = n.texto;
  }
  function escolherNivel(i) {
    if (rodando) return;
    nivel = i; programa = []; historico = [];
    msgRobo.className = "msg"; msgRobo.textContent = "";
    desenharNiveis(); desenharPrograma(); prepararTabuleiro();
  }

  async function executar() {
    if (rodando) { parar = true; return; }
    if (!programa.length) { msgRobo.className = "msg erro"; msgRobo.textContent = "O algoritmo está vazio. Adicione comandos."; return; }
    prepararTabuleiro();
    rodando = true; parar = false;
    const botao = $("#executar"); botao.querySelector("span").textContent = "Parar"; botao.classList.add("parar"); botao.classList.remove("pronto");
    msgRobo.className = "msg"; msgRobo.textContent = "Executando…";
    const n = NIVEIS[nivel], vel = calma ? 60 : 380; // velocidade normal, sempre
    const elRobo = $("#robo");
    let erro = "";
    const passos = expandir(programa, "", []);
    for (const [c, id] of passos) {
      if (parar) { erro = "Execução interrompida."; break; }
      desenharPrograma(id);
      if (c === "D") { robo.dir = (robo.dir + 1) % 4; giro += 90; }
      else if (c === "E") { robo.dir = (robo.dir + 3) % 4; giro -= 90; }
      else if (c === "M") { robo.dir = (robo.dir + 2) % 4; giro += 180; }
      else {
        const nx = robo.x + [0, 1, 0, -1][robo.dir], ny = robo.y + [-1, 0, 1, 0][robo.dir];
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= LINHAS) erro = "O robô tentou sair do tabuleiro.";
        else if (ehParede(nx, ny)) erro = "O robô bateu na parede.";
        else {
          marcarRastro(robo.x, robo.y); robo.x = nx; robo.y = ny;
          n.estrelas.forEach((s, i) => {
            if (igual(s, nx, ny) && !estrelasPegas.has(i)) { estrelasPegas.add(i); const e = camada.querySelector('[data-e="' + i + '"]'); if (e) e.classList.add("pega"); }
          });
        }
      }
      moverRobo();
      if (erro) { elRobo.classList.remove("bateu"); void elRobo.offsetWidth; elRobo.classList.add("bateu"); break; }
      await espera(vel);
    }
    desenharPrograma();
    const total = contar(programa);
    const chegou = igual(n.alvo, robo.x, robo.y), todas = estrelasPegas.size === n.estrelas.length;
    if (erro) { msgRobo.className = "msg erro"; msgRobo.textContent = erro + (parar ? "" : " Um erro de lógica muda o resultado: ajuste a sequência."); }
    else if (chegou && todas) {
      elRobo.classList.add("venceu");
      const melhor = !feitos[nivel] || total < feitos[nivel];
      if (melhor) { feitos[nivel] = total; guardar("robo_feitos4", feitos); }
      msgRobo.className = "msg ok";
      msgRobo.textContent = "Missão cumprida com " + total + " comandos!" +
        (nivel < NIVEIS.length - 1 ? " Siga para o próximo desafio." : " Você terminou todos os desafios.");
      desenharNiveis();
    } else if (chegou) { msgRobo.className = "msg erro"; msgRobo.textContent = "Chegou ao alvo, mas faltou pegar " + (n.estrelas.length - estrelasPegas.size) + " estrela(s)."; }
    else { msgRobo.className = "msg erro"; msgRobo.textContent = "O robô obedeceu tudo, mas parou longe do alvo. Faltaram ou sobraram passos."; }
    rodando = false; botao.querySelector("span").textContent = "Executar"; botao.classList.remove("parar");
  }

  $$("[data-cmd]").forEach((b) => b.addEventListener("click", () => adicionar(b.dataset.cmd)));
  divProg.addEventListener("click", (e) => { const b = e.target.closest("button[data-id]"); if (b) apagar(b.dataset.id); });
  $("#niveis").addEventListener("click", (e) => { const b = e.target.closest("[data-nivel]"); if (b) escolherNivel(Number(b.dataset.nivel)); });
  $("#executar").addEventListener("click", executar);
  $("#limpar").addEventListener("click", () => { if (!rodando && programa.length) { salvarHistorico(); programa = []; desenharPrograma(); prepararTabuleiro(); } });
  $("#desfazer").addEventListener("click", () => { if (!rodando && historico.length) { programa = JSON.parse(historico.pop()); desenharPrograma(); prepararTabuleiro(); } });
  document.addEventListener("keydown", (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    const r = $("#algoritmo").getBoundingClientRect();
    if (r.bottom < 120 || r.top > innerHeight - 120) return; // só com o robô na tela
    const mapa = { ArrowUp: "A1", ArrowLeft: "E", ArrowRight: "D", ArrowDown: "M" };
    if (mapa[e.key]) { e.preventDefault(); adicionar(mapa[e.key]); }
    else if (e.key === "Enter" && document.activeElement === document.body) { e.preventDefault(); executar(); }
    else if (e.key === "Backspace") { e.preventDefault(); $("#desfazer").click(); }
  });
  escolherNivel(0);

  /* =========================================================
     3. BANCADA DE PRÁTICAS (abas)
     ========================================================= */
  const abas = $$('#bancada .abas [role="tab"]');
  let bancadaEmDemo = false;
  // nada vem aberto: a pessoa escolhe primeiro o que quer testar
  function abrirAba(aba) {
    if (bancadaEmDemo) return;
    $("#bancada").classList.add("bancada-escolhida");
    abas.forEach((a) => {
      const sel = a === aba;
      a.setAttribute("aria-selected", sel ? "true" : "false");
      a.tabIndex = sel ? 0 : -1;
      $("#" + a.getAttribute("aria-controls")).hidden = !sel;
    });
  }
  abas.forEach((a, i) => {
    a.addEventListener("click", () => abrirAba(a));
    a.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const prox = abas[(i + (e.key === "ArrowRight" ? 1 : abas.length - 1)) % abas.length];
      abrirAba(prox); prox.focus();
    });
  });

  /* ---- C ---- */
  $("#c-rodar").addEventListener("click", () => {
    const frase = $("#c-frase").value;
    let vezes = Math.round(Number($("#c-vezes").value));
    const saida = $("#c-saida");
    let txt = '<span class="p">$</span> gcc programa.c -o programa\n';
    if (frase.includes('"')) {
      txt += '<span class="e">programa.c:6: erro: as aspas fecharam o texto antes da hora.\nPara usar aspas dentro da frase, escreva \\" no código.</span>';
    } else if (!(vezes >= 1 && vezes <= 10)) {
      txt += '<span class="e">Para o exercício, use um número de 1 a 10 em "vezes".</span>';
    } else {
      txt += '<span class="p">$</span> ./programa\n' + Array(vezes).fill(esc(frase)).join("\n");
    }
    saida.innerHTML = txt;
  });

  /* ---- Java ---- */
  let cliques = 0;
  $("#j-rodar").addEventListener("click", () => {
    cliques = 0;
    $("#j-saida").innerHTML = '<div class="janela"><div class="barra-j"><span>' + esc($("#j-titulo").value || " ") +
      '</span><i></i></div><div class="corpo-j"><button type="button" id="j-btn">' + esc($("#j-botao").value || " ") +
      '</button><span class="aviso" id="j-conta">O botão ainda não foi clicado.</span></div></div>';
    $("#j-btn").addEventListener("click", () => {
      cliques++;
      $("#j-conta").textContent = "Clicado " + cliques + (cliques === 1 ? " vez." : " vezes.") + " Para reagir ao clique, o programa precisaria de um ActionListener.";
    });
  });

  /* ---- SQL ---- */
  const PESSOAS = [
    [1, "Ana Clara", 15, "Montes Claros"], [2, "Bruno", 17, "Bocaiúva"], [3, "Carla", 16, "Janaúba"],
    [4, "Daniel", 18, "Montes Claros"], [5, "Eduarda", 14, "Pirapora"], [6, "Felipe", 16, "Bocaiúva"],
    [7, "Gabriela", 19, "Montes Claros"], [8, "Henrique", 15, "Janaúba"], [9, "Isabela", 17, "Pirapora"]
  ];
  /* Motor de SQL de brinquedo: SELECT [TOP n] colunas FROM alunos [WHERE ...] [ORDER BY coluna [ASC|DESC]].
     As mensagens imitam as do gerenciador de banco de dados usado no laboratório. */
  const COLS_SQL = ["id", "nome", "idade", "cidade"];
  const MISSOES_SQL = [
    { titulo: "Veja a tabela inteira", texto: "O asterisco (*) quer dizer todas as colunas. Aperte Executar para ver todos os alunos da tabela.",
      inicio: "SELECT * FROM alunos;", certo: "SELECT * FROM alunos" },
    { titulo: "Filtre por cidade", texto: "WHERE filtra as linhas. Complete a consulta para mostrar só os alunos de Janaúba (o texto vai entre aspas simples).",
      inicio: "SELECT * FROM alunos\nWHERE cidade = '';", certo: "SELECT * FROM alunos WHERE cidade = 'Janaúba'" },
    { titulo: "Escolha colunas e ordene", texto: "Mostre só o nome e a idade de quem tem 16 anos ou mais, do mais velho para o mais novo. Complete o ORDER BY com a coluna e a palavra DESC.",
      inicio: "SELECT nome, idade FROM alunos\nWHERE idade >= 16\nORDER BY ;", certo: "SELECT nome, idade FROM alunos WHERE idade >= 16 ORDER BY idade DESC" },
    { titulo: "Os 3 mais novos", texto: "TOP limita quantas linhas voltam. Mostre o nome e a idade só dos 3 alunos mais novos.",
      inicio: "SELECT nome, idade FROM alunos\nORDER BY idade;", certo: "SELECT TOP 3 nome, idade FROM alunos ORDER BY idade" }
  ];
  function erroSql(n, nivel, texto) { const e = new Error(texto); e.sql = "Msg " + n + ", Nível " + nivel + ", Estado 1, Linha 1\n" + texto; return e; }
  function lexSql(txt) {
    const re = /\s*(?:('(?:[^']|'')*')|(\d+(?:\.\d+)?)|(>=|<=|<>|!=|=|>|<)|([A-Za-zÀ-ú_][\wÀ-ú.]*)|(\*|,|;|\(|\)))/y;
    const t = []; let m;
    re.lastIndex = 0;
    while (re.lastIndex < txt.length) {
      const antes = re.lastIndex;
      if (/^\s*$/.test(txt.slice(antes))) break;
      m = re.exec(txt);
      if (!m) throw erroSql(102, 15, "Sintaxe incorreta próxima a '" + txt.slice(antes).trim().split(/\s/)[0] + "'.");
      if (m[1]) t.push({ t: "s", v: m[1].slice(1, -1).replace(/''/g, "'") });
      else if (m[2]) t.push({ t: "n", v: Number(m[2]) });
      else if (m[3]) t.push({ t: "o", v: m[3] });
      else if (m[4]) t.push({ t: "p", v: m[4], up: m[4].toUpperCase() });
      else t.push({ t: "x", v: m[5] });
    }
    return t;
  }
  function analisarSql(txt) {
    const t = lexSql(txt); let k = 0;
    const ver = () => t[k], pega = () => t[k++];
    const palavra = (w) => ver() && ver().t === "p" && ver().up === w;
    const exige = (w) => { if (!palavra(w)) throw erroSql(102, 15, "Sintaxe incorreta próxima a '" + (ver() ? ver().v : "fim da consulta") + "'. Era esperado " + w + "."); k++; };
    const coluna = () => { const c = pega(); if (!c || c.t !== "p") throw erroSql(102, 15, "Sintaxe incorreta próxima a '" + (c ? c.v : "fim da consulta") + "'."); const n = c.v.toLowerCase(); if (!COLS_SQL.includes(n)) throw erroSql(207, 16, "Nome de coluna '" + c.v + "' inválido."); return n; };
    if (!t.length) throw erroSql(102, 15, "A consulta está vazia.");
    exige("SELECT");
    const q = { top: null, cols: [], where: [], order: null };
    if (palavra("TOP")) { k++; const n = pega(); if (!n || n.t !== "n") throw erroSql(102, 15, "Depois de TOP vem um número."); q.top = n.v; }
    if (ver() && ver().v === "*") { k++; q.cols = COLS_SQL.slice(); }
    else { q.cols.push(coluna()); while (ver() && ver().v === ",") { k++; q.cols.push(coluna()); } }
    exige("FROM");
    const tab = pega();
    if (!tab || tab.t !== "p") throw erroSql(102, 15, "Falta o nome da tabela depois de FROM.");
    if (!/^(dbo\.)?alunos$/i.test(tab.v)) throw erroSql(208, 16, "Nome de objeto '" + tab.v + "' inválido.");
    if (palavra("WHERE")) {
      k++;
      let grupo = [];
      for (;;) {
        const c = coluna(), op = pega();
        if (!op || (op.t !== "o" && !(op.t === "p" && op.up === "LIKE"))) throw erroSql(102, 15, "Sintaxe incorreta próxima a '" + (op ? op.v : "fim da consulta") + "'. Use =, >, <, >=, <= ou <>.");
        const v = pega();
        if (!v || (v.t !== "s" && v.t !== "n")) throw erroSql(102, 15, v && v.t === "p" ? "Texto vai entre aspas simples: '" + v.v + "'." : "Falta o valor da comparação.");
        grupo.push([c, op.t === "p" ? "LIKE" : op.v, v.v]);
        if (palavra("AND")) { k++; continue; }
        if (palavra("OR")) { k++; q.where.push(grupo); grupo = []; continue; }
        break;
      }
      q.where.push(grupo);
    }
    if (palavra("ORDER")) {
      k++; exige("BY");
      if (!ver() || ver().t !== "p") throw erroSql(102, 15, "Sintaxe incorreta próxima a 'BY'. Falta a coluna do ORDER BY.");
      q.order = { col: coluna(), desc: false };
      if (palavra("DESC")) { k++; q.order.desc = true; } else if (palavra("ASC")) k++;
    }
    if (ver() && ver().v === ";") k++;
    if (ver()) throw erroSql(102, 15, "Sintaxe incorreta próxima a '" + ver().v + "'.");
    return q;
  }
  const semAcentoSql = (x) => String(x).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function comparar(a, op, b) {
    if (op === "LIKE") { const re = new RegExp("^" + semAcentoSql(b).replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$"); return re.test(semAcentoSql(a)); }
    if (typeof a === "string" || typeof b === "string") { a = semAcentoSql(a); b = semAcentoSql(b); } // como o SQL, sem diferença de maiúsculas e acentos
    return op === "=" ? a == b : op === ">" ? a > b : op === "<" ? a < b : op === ">=" ? a >= b : op === "<=" ? a <= b : a != b;
  }
  function rodarSql(q) {
    const linha = (p) => ({ id: p[0], nome: p[1], idade: p[2], cidade: p[3] });
    let r = PESSOAS.map(linha).filter((l) => !q.where.length || q.where.some((g) => g.every(([c, op, v]) => comparar(l[c], op, v))));
    if (q.order) { const c = q.order.col; r = r.slice().sort((a, b) => (typeof a[c] === "number" ? a[c] - b[c] : semAcentoSql(a[c]).localeCompare(semAcentoSql(b[c]))) * (q.order.desc ? -1 : 1)); }
    if (q.top !== null) r = r.slice(0, q.top);
    return r;
  }
  function corSql(txt) {
    return esc(txt).replace(/('(?:[^'&]|&(?!#39;)[^;]*;|'')*'?)|(\b\d+\b)|\b(SELECT|FROM|WHERE|ORDER|BY|AND|OR|TOP|DESC|ASC|LIKE)\b|(\*|&gt;=|&lt;=|&lt;&gt;|!=|=|&gt;|&lt;|,|;)/gi,
      (m, s1, n, k, o) => s1 ? '<span class="s">' + s1 + "</span>" : n ? '<span class="n">' + n + "</span>" : k ? '<span class="k">' + k + "</span>" : '<span class="o">' + o + "</span>");
  }
  const editor = $("#sql-editor"), cor = $("#sql-cor");
  let missaoSql = 0;
  const feitasSql = new Set();
  function pintarEditor() {
    cor.innerHTML = corSql(editor.value) + "\n";
    const n = editor.value.split("\n").length;
    $("#sql-linhas").textContent = Array.from({ length: Math.max(n, 3) }, (_, i) => i + 1).join("\n");
    cor.scrollTop = editor.scrollTop; cor.scrollLeft = editor.scrollLeft;
  }
  function mostrarMissao() {
    const m = MISSOES_SQL[missaoSql];
    $("#sql-missao").innerHTML = "<b>Missão " + (missaoSql + 1) + " de " + MISSOES_SQL.length + ": " + esc(m.titulo) + ".</b> " + esc(m.texto);
    editor.value = m.inicio; pintarEditor();
    $("#sql-proxima").hidden = true;
    $("#sql-msg").className = "msg"; $("#sql-msg").textContent = "";
  }
  function abaSaida(msg) {
    $("#sql-aba-res").setAttribute("aria-selected", String(!msg)); $("#sql-aba-msg").setAttribute("aria-selected", String(!!msg));
    $("#sql-grade").hidden = !!msg; $("#sql-mensagens").hidden = !msg;
  }
  function executarSql() {
    const status = $("#sql-status"), msgs = $("#sql-mensagens");
    const hora = new Date().toLocaleString("pt-BR");
    let q, r;
    try { q = analisarSql(editor.value); r = rodarSql(q); }
    catch (e) {
      msgs.className = "ssms-mensagens erro"; msgs.textContent = (e.sql || e.message) + "\n\nHorário de conclusão: " + hora;
      abaSaida(true);
      status.className = "ssms-status erro"; $("#sql-status-texto").textContent = "Consulta concluída com erros."; $("#sql-linhas-total").textContent = "0 linhas";
      $("#sql-msg").className = "msg erro"; $("#sql-msg").textContent = "O banco não entendeu a consulta. Leia a aba Mensagens: ela mostra onde está o erro.";
      return;
    }
    $("#sql-grade").innerHTML = r.length
      ? "<table><thead><tr><th class=\"lin\"></th>" + q.cols.map((c) => "<th>" + c + "</th>").join("") + "</tr></thead><tbody>" +
        r.map((l, i) => '<tr class="nova" style="animation-delay:' + Math.min(i, 12) * 30 + 'ms"><td class="lin">' + (i + 1) + "</td>" + q.cols.map((c) => "<td>" + esc(l[c]) + "</td>").join("") + "</tr>").join("") + "</tbody></table>"
      : '<p class="vazio">A consulta funcionou, mas nenhuma linha atende ao filtro.</p>';
    msgs.className = "ssms-mensagens"; msgs.textContent = "(" + r.length + (r.length === 1 ? " linha afetada)" : " linhas afetadas)") + "\n\nHorário de conclusão: " + hora;
    abaSaida(false);
    status.className = "ssms-status ok"; $("#sql-status-texto").textContent = "Consulta executada com êxito.";
    $("#sql-linhas-total").textContent = r.length + (r.length === 1 ? " linha" : " linhas");
    // confere a missão: mesmas colunas, mesmas linhas e, se pedia ordem, a mesma ordem
    const m = MISSOES_SQL[missaoSql], qc = analisarSql(m.certo), rc = rodarSql(qc);
    const mesmasCols = q.cols.length === qc.cols.length && qc.cols.every((c) => q.cols.includes(c));
    const ids = (x) => x.map((l) => l.id), mesmasLinhas = ids(r).slice().sort((a, b) => a - b).join() === ids(rc).slice().sort((a, b) => a - b).join();
    const ordemOk = !qc.order || r.map((l) => l[qc.order.col]).join() === rc.map((l) => l[qc.order.col]).join();
    if (mesmasCols && mesmasLinhas && ordemOk) {
      feitasSql.add(missaoSql);
      const ultima = missaoSql === MISSOES_SQL.length - 1;
      $("#sql-msg").className = "msg ok";
      $("#sql-msg").textContent = ultima ? "Missão cumprida! Você completou as 4 missões de SQL. Continue testando suas próprias consultas." : "Missão cumprida! " + r.length + (r.length === 1 ? " linha certa." : " linhas certas.");
      $("#sql-proxima").hidden = ultima;
    } else {
      $("#sql-msg").className = "msg erro";
      $("#sql-msg").textContent = !mesmasCols ? "A consulta rodou, mas as colunas não são as que a missão pede." : !mesmasLinhas ? "A consulta rodou, mas as linhas não batem com a missão. Confira o filtro." : "As linhas estão certas, mas a ordem não. Confira o ORDER BY.";
    }
  }
  function inserirSql(txt) {
    const a = editor.selectionStart, b = editor.selectionEnd;
    editor.value = editor.value.slice(0, a) + txt + editor.value.slice(b);
    editor.focus(); editor.selectionStart = editor.selectionEnd = a + txt.length; pintarEditor();
  }
  editor.addEventListener("input", pintarEditor);
  editor.addEventListener("scroll", () => { cor.scrollTop = editor.scrollTop; cor.scrollLeft = editor.scrollLeft; });
  editor.addEventListener("keydown", (e) => { if (e.key === "F5" || (e.key === "Enter" && (e.ctrlKey || e.metaKey))) { e.preventDefault(); executarSql(); } });
  $("#sql-executar").addEventListener("click", executarSql);
  $("#sql-nova").addEventListener("click", () => { editor.value = ""; pintarEditor(); editor.focus(); });
  $$("[data-ins]").forEach((b) => b.addEventListener("click", () => inserirSql(b.dataset.ins)));
  $$("#ssms [data-col]").forEach((b) => b.addEventListener("click", () => inserirSql(b.dataset.col)));
  $("#sql-aba-res").addEventListener("click", () => abaSaida(false));
  $("#sql-aba-msg").addEventListener("click", () => abaSaida(true));
  $("#sql-proxima").addEventListener("click", () => { missaoSql = Math.min(missaoSql + 1, MISSOES_SQL.length - 1); mostrarMissao(); });
  mostrarMissao();
  $("#sql-grade").innerHTML = '<p class="vazio">Aperte Executar para ver o resultado aqui.</p>';

  /* ---- Teste de software ---- */
  const PROGRAMAS = [
    { linhas: ["float nota1 = 8, nota2 = 6;", "float media = nota1 + nota2 / 2;", 'printf("Média: %.1f", media);'],
      erro: 1, deveria: "Mostrar a média das notas 8 e 6, que é 7.", aconteceu: "Apareceu Média: 11.0",
      explica: "A divisão é feita antes da soma. O certo é (nota1 + nota2) / 2, com parênteses." },
    { linhas: ["float media = 6.0;", "if (media > 6) {", '    printf("Aprovado");', "} else {", '    printf("Reprovado");', "}"],
      erro: 1, deveria: "Aprovar quem tem média 6 ou mais.", aconteceu: "Com média 6, apareceu Reprovado.",
      explica: "O sinal > deixa o 6 de fora. O certo é media >= 6." },
    { linhas: ["int i;", "for (i = 1; i < 10; i++) {", '    printf("%d ", i);', "}"],
      erro: 1, deveria: "Contar de 1 até 10.", aconteceu: "Apareceu 1 2 3 4 5 6 7 8 9",
      explica: "A repetição para antes do 10. O certo é i <= 10." },
    { linhas: ["int idade = 15;", "if (idade >= 18) {", '    printf("Pode tirar carteira");', "}", 'printf("Fim");', 'printf("Pode tirar carteira");'],
      erro: 5, deveria: "Só avisar que pode tirar carteira quem tem 18 anos ou mais.", aconteceu: "Com idade 15, apareceu Pode tirar carteira.",
      explica: "A última linha está fora do if e roda sempre. Ela deve ser apagada." }
  ];
  let progAtual = 0, acertosTeste = 0, respondido = false;
  function mostrarPrograma() {
    const p = PROGRAMAS[progAtual]; respondido = false;
    $("#t-deveria").textContent = p.deveria;
    $("#t-aconteceu").textContent = p.aconteceu;
    $("#t-msg").className = "msg"; $("#t-msg").textContent = "";
    $("#t-codigo").innerHTML = p.linhas.map((l, i) => '<li><button type="button" data-l="' + i + '"><span>' + (i + 1) + "</span><span>" + esc(l) + "</span></button></li>").join("");
    $("#t-placar").textContent = "Programa " + (progAtual + 1) + " de " + PROGRAMAS.length + " · acertos: " + acertosTeste;
  }
  $("#t-codigo").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-l]");
    if (!b || respondido) return;
    const p = PROGRAMAS[progAtual], l = Number(b.dataset.l), msg = $("#t-msg");
    respondido = true;
    $$("#t-codigo li")[p.erro].classList.add("certa");
    if (l === p.erro) { acertosTeste++; msg.className = "msg ok"; msg.textContent = "Achou! " + p.explica; }
    else { b.parentElement.classList.add("errada"); msg.className = "msg erro"; msg.textContent = "Não é essa linha. " + p.explica; }
    $("#t-placar").textContent = "Programa " + (progAtual + 1) + " de " + PROGRAMAS.length + " · acertos: " + acertosTeste;
  });
  $("#t-proximo").addEventListener("click", () => {
    progAtual = (progAtual + 1) % PROGRAMAS.length;
    if (progAtual === 0) acertosTeste = 0;
    mostrarPrograma();
  });
  mostrarPrograma();


  /* ---- Demonstrações da bancada: o site mostra, devagar e com destaque, depois a pessoa repete ---- */
  const tocarB = async (el, ms) => { el.classList.add("demo-toque"); await espera(calma ? 0 : ms || 1200); el.classList.remove("demo-toque"); await espera(calma ? 0 : 250); };
  async function digitarB(el, texto) {
    el.classList.add("demo-toque"); await espera(calma ? 0 : 600);
    el.value = ""; el.dispatchEvent(new Event("input", { bubbles: true }));
    for (const ch of texto) { el.value += ch; el.dispatchEvent(new Event("input", { bubbles: true })); await espera(calma ? 0 : 85); }
    await espera(calma ? 0 : 600); el.classList.remove("demo-toque"); await espera(calma ? 0 : 250);
  }
  async function digitarSql(texto) { // escreve no fim do editor, letra por letra
    for (const ch of texto) { editor.value += ch; pintarEditor(); await espera(calma ? 0 : 70); }
  }
  const DEMOS_B = {
    c: { fim: "Agora é a sua vez: mude a frase e a quantidade e aperte Compilar e executar.",
      rodar: async () => {
        await digitarB($("#c-vezes"), "2");
        await digitarB($("#c-frase"), "Olá, visitante!");
        await tocarB($("#c-rodar")); $("#c-rodar").click(); await espera(calma ? 0 : 1600);
        await tocarB($("#c-saida"), 1800);
      } },
    java: { fim: "Agora é a sua vez: escreva os seus textos, execute e clique no botão da janela.",
      rodar: async () => {
        await digitarB($("#j-titulo"), "Janela do WorkTech");
        await digitarB($("#j-botao"), "Aperte aqui");
        await tocarB($("#j-rodar")); $("#j-rodar").click(); await espera(calma ? 0 : 1000);
        for (let k = 0; k < 2; k++) { const b = $("#j-btn"); if (!b) break; await tocarB(b, 900); b.click(); await espera(calma ? 0 : 700); }
        const conta = $("#j-conta"); if (conta) await tocarB(conta, 1600);
      } },
    sql: { fim: "Agora é a sua vez: faça a missão que aparece em cima do editor e aperte Executar.",
      rodar: async () => {
        await tocarB($("#sql-nova")); editor.value = ""; pintarEditor();
        await digitarSql("SELECT ");
        const nome = $('#ssms .colunas [data-col="nome"]'), cidade = $('#ssms .colunas [data-col="cidade"]');
        const colNome = nome && nome.offsetParent ? nome : $('.ssms-cols-cel [data-col="nome"]'), colCidade = cidade && cidade.offsetParent ? cidade : $('.ssms-cols-cel [data-col="cidade"]');
        await tocarB(colNome); editor.value += "nome"; pintarEditor(); await espera(calma ? 0 : 300);
        await digitarSql(", ");
        await tocarB(colCidade); editor.value += "cidade"; pintarEditor(); await espera(calma ? 0 : 300);
        await digitarSql("\nFROM alunos;");
        await tocarB($("#sql-executar")); executarSql(); await espera(calma ? 0 : 900);
        $("#sql-msg").className = "msg"; $("#sql-msg").textContent = "";
        await tocarB($("#sql-grade"), 2200);
        await tocarB($("#sql-status"), 1400);
      },
      depois: () => { mostrarMissao(); $("#sql-grade").innerHTML = '<p class="vazio">Aperte Executar para ver o resultado aqui.</p>'; } },
    teste: { fim: "Agora é a sua vez: leia o novo programa e toque na linha com o erro.",
      rodar: async () => {
        await tocarB($("#t-deveria").parentElement, 1800);
        await tocarB($("#t-aconteceu").parentElement, 1800);
        const certo = $('#t-codigo [data-l="' + PROGRAMAS[progAtual].erro + '"]');
        await tocarB(certo, 1400); certo.click(); await espera(calma ? 0 : 600);
        await tocarB($("#t-msg"), 2600);
      },
      depois: () => { acertosTeste = 0; $("#t-proximo").click(); } }
  };
  $$("#bancada .bdemo").forEach((barra) => {
    const tipo = barra.dataset.demo, painel = barra.closest('[role="tabpanel"]'), D = DEMOS_B[tipo];
    const acoes = $(".bdemo-acoes", barra), rotulo = $(".licao-rotulo", barra), explica = $(".bdemo-explica", barra), texto0 = explica.textContent;
    acoes.addEventListener("click", async (e) => {
      if (!e.target.closest("[data-bdemo]") || bancadaEmDemo) return;
      bancadaEmDemo = true; painel.classList.add("em-demo"); barra.classList.add("rodando"); barra.classList.remove("sua-vez");
      rotulo.textContent = "Demonstração · assistindo"; explica.textContent = texto0; acoes.hidden = true;
      if (innerWidth < 900) barra.scrollIntoView({ behavior: calma ? "auto" : "smooth", block: "start" });
      try { await espera(calma ? 0 : 700); await D.rodar(); } catch (err) {}
      if (D.depois) D.depois();
      painel.classList.remove("em-demo"); barra.classList.remove("rodando"); barra.classList.add("sua-vez");
      rotulo.textContent = "Sua vez"; explica.textContent = D.fim;
      $("[data-bdemo]", barra).textContent = "▶ Ver de novo"; acoes.hidden = false;
      bancadaEmDemo = false;
    });
  });

  /* =========================================================
     4. UMA PEQUENA REDE (switch, cabos animados, ping)
     ========================================================= */
  const NS = "http://www.w3.org/2000/svg";
  const PCS = [
    { nome: "PC 1", ip: "192.168.0.11", x: 90, y: 80, porta: 0 },
    { nome: "PC 2", ip: "192.168.0.12", x: 470, y: 80, porta: 2 },
    { nome: "PC 3", ip: "192.168.0.13", x: 90, y: 320, porta: 1 },
    { nome: "PC 4", ip: "192.168.0.14", x: 470, y: 320, porta: 3 }
  ];
  const PORTAS_X = [232, 264, 296, 328], PORTA_Y = 207;
  const ligado = PCS.map(() => true);
  const svg = $("#rede-svg"), log = $("#rede-log"), saidaRede = $("#rede-saida");
  const pontoPC = (p) => ({ x: p.x, y: p.y < 200 ? p.y + 46 : p.y - 38 });
  const pontoPorta = (p) => ({ x: PORTAS_X[p.porta], y: PORTA_Y });

  // Monta o desenho uma vez só; depois só muda classes e atributos
  let h = "";
  PCS.forEach((p, i) => {
    const a = pontoPC(p), b = pontoPorta(p);
    h += '<g class="cabo" data-cabo="' + i + '" tabindex="0" role="button" aria-label="Cabo do ' + p.nome + '">' +
      '<line class="vis" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>' +
      '<line class="alvo-clique" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/></g>';
  });
  h += '<rect x="196" y="170" width="168" height="62" rx="12" fill="#050608"/><text x="280" y="192" fill="#fff" text-anchor="middle" font-family="Archivo, sans-serif" font-size="15" font-weight="700">Switch</text>';
  PORTAS_X.forEach((x, k) => { h += '<rect x="' + (x - 9) + '" y="' + (PORTA_Y - 6) + '" width="18" height="12" rx="2" fill="#1f2a44" stroke="#3d5a9e"/><circle class="led on" data-led="' + k + '" cx="' + x + '" cy="223" r="4"/>'; });
  PCS.forEach((p, i) => {
    const topo = p.y < 200;
    h += '<g transform="translate(' + (p.x - 48) + "," + (p.y - 34) + ')">' +
      '<rect width="96" height="62" rx="8" fill="#050608"/><rect class="tela-pc" data-tela="' + i + '" x="7" y="7" width="82" height="44" rx="4" fill="#2f63e0"/>' +
      '<rect x="40" y="62" width="16" height="9" fill="#050608"/><rect x="26" y="71" width="44" height="6" rx="3" fill="#050608"/>' +
      '<text x="48" y="35" fill="#fff" text-anchor="middle" font-family="Archivo, sans-serif" font-size="17" font-weight="700">' + p.nome + "</text></g>" +
      '<text x="' + p.x + '" y="' + (topo ? p.y - 44 : p.y + 64) + '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="14" fill="#0b2a6f">' + p.ip + "</text>";
  });
  h += '<g id="pacote" style="display:none"><rect x="-13" y="-9" width="26" height="18" rx="3" fill="#fff" stroke="#050608" stroke-width="2.5"/><path id="pacote-ico" d="M-11 -7 L0 2 L11 -7" fill="none" stroke="#050608" stroke-width="2.5"/></g>';
  svg.innerHTML = h;
  const cabos = $$(".cabo", svg);
  cabos.forEach((g) => {
    const l = g.querySelector(".vis"), L = Math.hypot(l.x2.baseVal.value - l.x1.baseVal.value, l.y2.baseVal.value - l.y1.baseVal.value);
    l.style.strokeDasharray = L + " " + L; l.style.strokeDashoffset = 0; g.dataset.l = L;
  });

  function escreverLog(texto, classe) {
    const linha = document.createElement("div");
    if (classe) linha.className = classe;
    linha.textContent = texto;
    linha.classList.add("nova-linha");
    log.appendChild(linha);
    while (log.children.length > 60) log.firstChild.remove();
    log.scrollTop = log.scrollHeight;
  }
  function piscar(porta) { const l = svg.querySelector('[data-led="' + porta + '"]'); if (l && l.classList.contains("on")) { l.classList.remove("pisca"); void l.getBoundingClientRect(); l.classList.add("pisca"); } }

  function definirCabo(i, conectar) {
    return new Promise((fim) => {
      if (ligado[i] === conectar) { fim(); return; }
      ligado[i] = conectar;
      const g = cabos[i], l = g.querySelector(".vis"), L = Number(g.dataset.l);
      g.classList.toggle("solto", !conectar);
      l.style.strokeDashoffset = conectar ? 0 : L * 0.78; // sobra só a ponta solta perto do PC
      const led = svg.querySelector('[data-led="' + PCS[i].porta + '"]');
      if (!conectar) led.classList.remove("on");
      setTimeout(() => {
        if (conectar) led.classList.add("on");
        svg.querySelector('[data-tela="' + i + '"]').setAttribute("fill", conectar ? "#2f63e0" : "#8a93a6");
        escreverLog(conectar ? PCS[i].nome + ": cabo conectado, link ativo na porta " + (PCS[i].porta + 1) + "." : PCS[i].nome + ": cabo desconectado, computador isolado da rede.", conectar ? "ok" : "e");
        fim();
      }, calma ? 0 : 700);
    });
  }
  const trocarCabo = (i) => { const vai = !ligado[i]; definirCabo(i, vai).then(() => avisarLicao({ t: "cabo", i: i, ligado: vai })); };
  svg.addEventListener("click", (e) => { const g = e.target.closest("[data-cabo]"); if (g) trocarCabo(Number(g.dataset.cabo)); });
  svg.addEventListener("keydown", (e) => { const g = e.target.closest("[data-cabo]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); trocarCabo(Number(g.dataset.cabo)); } });

  const opPC = PCS.map((p, i) => '<option value="' + i + '">' + p.nome + " (" + p.ip + ")</option>").join("");
  $("#rede-de").innerHTML = opPC; $("#rede-para").innerHTML = opPC; $("#rede-para").value = "3";

  const pac = $("#pacote");
  // Leva o pacote por uma lista de pontos; "ate" corta o último trecho (0 a 1)
  function viajar(pontos, ms, ate) {
    return new Promise((fim) => {
      pac.style.display = "";
      const seg = [];
      let total = 0;
      for (let k = 1; k < pontos.length; k++) { const d = Math.hypot(pontos[k].x - pontos[k - 1].x, pontos[k].y - pontos[k - 1].y); seg.push(d); total += d; }
      const limite = total - seg[seg.length - 1] * (1 - (ate === undefined ? 1 : ate));
      const t0 = performance.now(), dur = calma ? 1 : ms * limite / total;
      function quadro(t) {
        const andou = Math.min(1, (t - t0) / dur) * limite;
        let resto = andou, k = 0;
        while (k < seg.length - 1 && resto > seg[k]) { resto -= seg[k]; k++; }
        const f = seg[k] ? Math.min(1, resto / seg[k]) : 1, a = pontos[k], b = pontos[k + 1];
        pac.setAttribute("transform", "translate(" + (a.x + (b.x - a.x) * f) + "," + (a.y + (b.y - a.y) * f) + ")");
        if (andou < limite) requestAnimationFrame(quadro); else fim();
      }
      requestAnimationFrame(quadro);
    });
  }
  // Uma viagem de A até B passando pelo switch. Devolve true se chegou.
  async function percorrer(de, para, ms) {
    const A = PCS[de], B = PCS[para];
    const ida = [pontoPC(A), pontoPorta(A)];
    if (!ligado[de]) { await viajar(ida, ms * .4, .3); return "origem"; }
    piscar(A.porta);
    if (!ligado[para]) { await viajar(ida.concat([pontoPorta(B), pontoPC(B)]), ms, .25); return "destino"; }
    await viajar(ida.concat([pontoPorta(B), pontoPC(B)]), ms);
    piscar(B.porta);
    return "ok";
  }
  let ocupada = false;
  // na demonstração tudo anda mais devagar, para dar tempo de acompanhar
  const lentidao = () => (typeof emDemo !== "undefined" && emDemo ? 2 : 1);
  async function enviarRede(tipo) {
    if (ocupada) return;
    const de = Number($("#rede-de").value), para = Number($("#rede-para").value);
    if (de === para) { saidaRede.className = "msg erro"; saidaRede.textContent = "Escolha computadores diferentes."; return; }
    ocupada = true;
    $("#pacote-ico").setAttribute("d", tipo === "arquivo" ? "M-6 -3 H6 M-6 2 H6" : "M-11 -7 L0 2 L11 -7");
    const nome = tipo === "arquivo" ? "trabalho.pdf" : "mensagem";
    escreverLog(PCS[de].nome + " enviando " + (tipo === "arquivo" ? "o arquivo trabalho.pdf" : "uma mensagem") + " para " + PCS[para].nome + "…", "p");
    const r = await percorrer(de, para, 1400 * lentidao());
    if (r === "ok") { saidaRede.className = "msg ok"; saidaRede.textContent = (tipo === "arquivo" ? "Arquivo compartilhado" : "Mensagem entregue") + ": " + PCS[de].nome + " → switch → " + PCS[para].nome + "."; escreverLog("Entregue em " + PCS[para].nome + " (" + PCS[para].ip + ").", "ok"); }
    else if (r === "origem") { saidaRede.className = "msg erro"; saidaRede.textContent = "O " + PCS[de].nome + " está sem cabo: a " + nome + " nem saiu dele."; escreverLog("Falha: " + PCS[de].nome + " não está conectado à rede.", "e"); }
    else { saidaRede.className = "msg erro"; saidaRede.textContent = "O switch tentou entregar, mas o " + PCS[para].nome + " está desconectado."; escreverLog("Falha: " + PCS[para].nome + " não respondeu.", "e"); }
    setTimeout(() => { pac.style.display = "none"; }, 400);
    ocupada = false;
    avisarLicao({ t: "envio", tipo: tipo, de: de, para: para, r: r });
  }
  async function ping() {
    if (ocupada) return;
    const de = Number($("#rede-de").value), para = Number($("#rede-para").value);
    if (de === para) { saidaRede.className = "msg erro"; saidaRede.textContent = "Escolha computadores diferentes."; return; }
    ocupada = true;
    $("#pacote-ico").setAttribute("d", "M-5 0 H5");
    escreverLog(PCS[de].nome + "> ping " + PCS[para].ip, "p");
    let recebidos = 0;
    for (let k = 0; k < 4; k++) {
      const r = await percorrer(de, para, 650 * lentidao());
      if (r === "ok") { await viajar([pontoPC(PCS[para]), pontoPorta(PCS[para]), pontoPorta(PCS[de]), pontoPC(PCS[de])], 650 * lentidao()); recebidos++; escreverLog("Resposta de " + PCS[para].ip + ": bytes=32 tempo<1ms TTL=128", "ok"); }
      else if (r === "origem") escreverLog("Falha geral: este computador está sem cabo.", "e");
      else escreverLog("Esgotado o tempo limite do pedido.", "e");
    }
    pac.style.display = "none";
    escreverLog("Pacotes: Enviados = 4, Recebidos = " + recebidos + ", Perdidos = " + (4 - recebidos));
    saidaRede.className = "msg " + (recebidos === 4 ? "ok" : "erro");
    saidaRede.textContent = recebidos === 4 ? "Ping respondido: os dois computadores se enxergam na rede." : "O ping falhou: confira os cabos.";
    ocupada = false;
    avisarLicao({ t: "ping", de: de, para: para, ok: recebidos === 4 });
  }
  /* ----- 3 demonstrações: o site mostra, o visitante repete ----- */
  const LICOES = [
    { titulo: "Mensagem pelo switch", explica: "Toda mensagem sai do computador pelo cabo, chega ao switch e o switch entrega só para o destino certo. Veja o PC 1 mandar uma mensagem para o PC 4.",
      depois: "Agora é a sua vez: faça igual.", passos: [{ txt: "Escolha De: PC 1 e Para: PC 4", ok: () => true, auto: true }, { txt: "Aperte Enviar mensagem e veja chegar no PC 4", ok: (e) => e.t === "envio" && e.tipo === "mensagem" && e.de === 0 && e.para === 3 && e.r === "ok" }],
      demo: async () => { await escolherDemo(0, 3); await apertarDemo("#rede-msg", () => enviarRede("mensagem")); } },
    { titulo: "O ping", explica: "O ping é um teste: um computador manda 4 pacotinhos e o outro responde cada um. Se todos voltam, os dois se enxergam na rede. Veja o PC 3 testar o PC 2.",
      depois: "Agora é a sua vez: faça o mesmo ping.", passos: [{ txt: "Escolha De: PC 3 e Para: PC 2", ok: () => true, auto: true }, { txt: "Aperte Ping e espere as 4 respostas", ok: (e) => e.t === "ping" && e.de === 2 && e.para === 1 && e.ok }],
      demo: async () => { await escolherDemo(2, 1); await apertarDemo("#rede-ping", ping); } },
    { titulo: "Cabo desconectado", explica: "Sem cabo não há caminho: a luz da porta do switch apaga e nada chega. Veja: o cabo do PC 2 sai, o PC 1 tenta mandar um arquivo e falha. Depois o cabo volta e o arquivo chega.",
      depois: "Agora é a sua vez: repita os 4 passos.", passos: [
        { txt: "Toque no cabo do PC 2 para desconectar", ok: (e) => e.t === "cabo" && e.i === 1 && !e.ligado },
        { txt: "Compartilhe um arquivo do PC 1 para o PC 2 (vai falhar)", ok: (e) => e.t === "envio" && e.tipo === "arquivo" && e.de === 0 && e.para === 1 && e.r !== "ok" },
        { txt: "Toque no cabo de novo para conectar", ok: (e) => e.t === "cabo" && e.i === 1 && e.ligado },
        { txt: "Compartilhe o arquivo de novo e veja chegar", ok: (e) => e.t === "envio" && e.tipo === "arquivo" && e.de === 0 && e.para === 1 && e.r === "ok" }],
      demo: async () => {
        await caboDemo(1, false); await escolherDemo(0, 1); await apertarDemo("#rede-arq", () => enviarRede("arquivo"));
        await espera(calma ? 0 : 1800); await caboDemo(1, true); await apertarDemo("#rede-arq", () => enviarRede("arquivo"));
      } }
  ];
  let licao = 0, faseLicao = "explicar", passoLicao = 0, emDemo = false;
  const licoesFeitas = new Set();
  const areaRede = $(".rede-area");
  async function escolherDemo(de, para) {
    for (const [id, v] of [["#rede-de", de], ["#rede-para", para]]) {
      const el = $(id); el.classList.add("demo-toque"); await espera(calma ? 0 : 700); el.value = String(v); await espera(calma ? 0 : 1100); el.classList.remove("demo-toque"); await espera(calma ? 0 : 300);
    }
  }
  async function apertarDemo(sel, acao) {
    const b = $(sel); b.classList.add("demo-toque"); await espera(calma ? 0 : 1300); b.classList.remove("demo-toque");
    await acao(); while (ocupada) await espera(100);
  }
  async function caboDemo(i, conectar) {
    const g = cabos[i]; g.classList.add("demo-cabo"); await espera(calma ? 0 : 1300);
    await definirCabo(i, conectar); g.classList.remove("demo-cabo"); await espera(calma ? 0 : 800);
  }
  function desenharLicao() {
    const L = LICOES[licao], caixa = $("#licao");
    $("#licao-passos").innerHTML = LICOES.map((_, i) => '<span class="' + (licoesFeitas.has(i) ? "feito" : i === licao ? "atual" : "") + '">' + (licoesFeitas.has(i) ? "✓" : i + 1) + "</span>").join("");
    caixa.classList.toggle("ok-licao", faseLicao === "ok");
    $("#licao-titulo").textContent = L.titulo;
    const lista = $("#licao-lista"), acoes = $("#licao-acoes");
    if (faseLicao === "explicar") {
      $("#licao-rotulo").textContent = "Demonstração " + (licao + 1) + " de 3";
      $("#licao-explica").textContent = L.explica; lista.innerHTML = "";
      acoes.innerHTML = '<button class="botao ver pequeno" type="button" data-l="ver">▶ Ver demonstração</button>';
    } else if (faseLicao === "demo") {
      $("#licao-rotulo").textContent = "Demonstração " + (licao + 1) + " de 3 · assistindo";
      $("#licao-explica").textContent = L.explica; lista.innerHTML = ""; acoes.innerHTML = "";
    } else if (faseLicao === "vez") {
      $("#licao-rotulo").textContent = "Sua vez · demonstração " + (licao + 1) + " de 3";
      $("#licao-explica").textContent = L.depois;
      lista.innerHTML = L.passos.map((p, i) => '<li class="' + (i < passoLicao ? "ok" : "") + '">' + esc(p.txt) + "</li>").join("");
      acoes.innerHTML = '<button class="botao contorno pequeno" type="button" data-l="ver" style="color:#fff;border-color:#fff">Ver de novo</button>';
    } else {
      const ultima = licao === LICOES.length - 1;
      $("#licao-rotulo").textContent = "OK!";
      $("#licao-explica").textContent = ultima ? "Você repetiu as 3 demonstrações. Agora a rede é sua: envie, faça ping e mexa nos cabos como quiser." : "Você repetiu a demonstração " + (licao + 1) + " direitinho.";
      lista.innerHTML = "";
      acoes.innerHTML = ultima ? '<button class="botao claro pequeno" type="button" data-l="recomecar">Recomeçar as demonstrações</button>' : '<button class="botao claro pequeno" type="button" data-l="proxima">OK, próxima demonstração</button>';
    }
  }
  async function verDemonstracao() {
    if (emDemo) return;
    emDemo = true; faseLicao = "demo"; desenharLicao();
    areaRede.classList.add("em-demo");
    if (innerWidth < 900) areaRede.scrollIntoView({ behavior: calma ? "auto" : "smooth", block: "start" });
    while (ocupada) await espera(100);
    // começa sempre do mesmo jeito: todos os cabos ligados
    for (let i = 0; i < PCS.length; i++) if (!ligado[i]) await definirCabo(i, true);
    await espera(calma ? 0 : 900);
    await LICOES[licao].demo();
    await espera(calma ? 0 : 1500);
    for (let i = 0; i < PCS.length; i++) if (!ligado[i]) await definirCabo(i, true);
    areaRede.classList.remove("em-demo"); emDemo = false;
    faseLicao = "vez"; passoLicao = 0;
    // passos automáticos (como "escolha o PC") contam assim que a vez começa
    while (LICOES[licao].passos[passoLicao] && LICOES[licao].passos[passoLicao].auto) passoLicao++;
    desenharLicao();
  }
  function avisarLicao(ev) {
    if (emDemo || faseLicao !== "vez") return;
    const L = LICOES[licao], p = L.passos[passoLicao];
    if (p && p.ok(ev)) {
      passoLicao++;
      if (passoLicao >= L.passos.length) { licoesFeitas.add(licao); faseLicao = "ok"; }
      desenharLicao();
    }
  }
  $("#licao-acoes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-l]"); if (!b) return;
    if (b.dataset.l === "ver") verDemonstracao();
    else if (b.dataset.l === "proxima") { licao++; faseLicao = "explicar"; desenharLicao(); }
    else { licao = 0; licoesFeitas.clear(); faseLicao = "explicar"; desenharLicao(); }
  });
  desenharLicao();

  $("#rede-msg").addEventListener("click", () => enviarRede("mensagem"));
  $("#rede-arq").addEventListener("click", () => enviarRede("arquivo"));
  $("#rede-ping").addEventListener("click", ping);
  $("#rede-religar").addEventListener("click", async () => {
    const soltos = PCS.map((_, i) => i).filter((i) => !ligado[i]);
    if (!soltos.length) { escreverLog("Todos os cabos já estão conectados.", "ok"); return; }
    for (const i of soltos) { definirCabo(i, true).then(() => avisarLicao({ t: "cabo", i: i, ligado: true })); await espera(calma ? 0 : 300); }
    saidaRede.className = "msg ok"; saidaRede.textContent = "Todos os cabos conectados.";
  });
  escreverLog("Rede pronta: 4 computadores ligados ao switch.", "ok");

  /* =========================================================
     5. TRADUTOR DO INFORMATIQUÊS
     ========================================================= */
  const RODADAS = [
    [["bug", "Erro em um programa que faz ele se comportar de um jeito inesperado."],
     ["cache", "Cópia guardada do que foi usado há pouco, para abrir mais rápido na próxima vez."],
     ["bit", "A menor unidade de informação do computador: vale 0 ou 1."],
     ["byte", "Um grupo de 8 bits, o suficiente para guardar uma letra."],
     ["firewall", "Barreira que controla o que pode entrar e sair de uma rede ou computador."],
     ["login", "Entrar em um sistema se identificando, normalmente com usuário e senha."]],
    [["hardware", "A parte física do computador, aquela que dá para tocar."],
     ["software", "Os programas: as instruções que dizem ao computador o que fazer."],
     ["backup", "Cópia de segurança dos arquivos, guardada em outro lugar."],
     ["pixel", "O menor ponto colorido que forma uma imagem na tela."],
     ["nuvem", "Guardar arquivos ou usar programas em computadores de outra empresa, pela internet."],
     ["IP", "Número que identifica um aparelho dentro de uma rede."]]
  ];
  let rodada = 0, escolhido = null, acertosTrad = 0, errosTrad = 0;
  function montarRodada() {
    const pares = RODADAS[rodada];
    escolhido = null; acertosTrad = 0; errosTrad = 0;
    $("#trad-termos").innerHTML = embaralhar(pares).map((p) => '<button type="button" data-termo="' + esc(p[0]) + '">' + esc(p[0]) + "</button>").join("");
    $("#trad-sentidos").innerHTML = embaralhar(pares).map((p) => '<button type="button" data-sentido="' + esc(p[0]) + '">' + esc(p[1]) + "</button>").join("");
    $("#trad-msg").className = "msg"; $("#trad-msg").textContent = "";
    placarTrad();
    $$("[data-rodada]").forEach((b) => { b.className = "botao pequeno " + (Number(b.dataset.rodada) === rodada ? "claro" : "contorno"); });
  }
  function placarTrad() { $("#trad-placar").textContent = acertosTrad + " de " + RODADAS[rodada].length + " · erros: " + errosTrad; }
  $("#trad-termos").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-termo]");
    if (!b || b.classList.contains("feito")) return;
    $$("#trad-termos button").forEach((x) => x.classList.remove("marcado"));
    b.classList.add("marcado"); escolhido = b;
  });
  $("#trad-sentidos").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-sentido]");
    if (!b || b.classList.contains("feito")) return;
    const msg = $("#trad-msg");
    if (!escolhido) { msg.className = "msg"; msg.textContent = "Primeiro toque em uma palavra da esquerda."; return; }
    if (b.dataset.sentido === escolhido.dataset.termo) {
      b.classList.add("feito"); escolhido.classList.remove("marcado"); escolhido.classList.add("feito");
      acertosTrad++; escolhido = null;
      msg.className = "msg ok";
      msg.textContent = acertosTrad === RODADAS[rodada].length ? "Rodada completa! Você fala informatiquês." : "Certo!";
    } else {
      errosTrad++; b.classList.remove("errou"); void b.offsetWidth; b.classList.add("errou");
      msg.className = "msg erro"; msg.textContent = "Ainda não. Tente outro significado.";
    }
    placarTrad();
  });
  $$("[data-rodada]").forEach((b) => b.addEventListener("click", () => { rodada = Number(b.dataset.rodada); montarRodada(); }));
  montarRodada();

  /* =========================================================
     6. CAÇA AO PHISHING
     ========================================================= */
  const MENSAGENS = [
    { de: "SMS de Banco Horizonte", texto: "URGENTE: sua conta será bloqueada hoje. Atualize seus dados agora em", link: "bit.ly/hrzatualiza", golpe: true,
      porque: "Pressa, ameaça de bloqueio e link encurtado pedindo dados. Banco não pede atualização por link em SMS." },
    { de: "Aviso da biblioteca da escola", texto: "Olá! O livro que você pegou vence na sexta. Você pode renovar no balcão da biblioteca.", link: "", golpe: false,
      porque: "Não pede senha, não tem link e indica um lugar que você já conhece." },
    { de: "Mensagem de número desconhecido", texto: "Oi, sou eu, troquei de número! Tô sem acesso ao banco, me faz um Pix de R$ 300 urgente? Te devolvo amanhã.", link: "", golpe: true,
      porque: "Golpe do número novo. Ligue para o número antigo da pessoa antes de qualquer coisa." },
    { de: "Email de Prêmios Brasil", texto: "Parabéns! Você foi sorteado e ganhou um celular novo. Pague só o frete de R$ 19,90 em", link: "premiocelulargratis.top", golpe: true,
      porque: "Prêmio de um sorteio que você não entrou, cobrança antecipada e endereço estranho." },
    { de: "Notificação do aplicativo Loja Pixel", texto: "Seu pedido 4821 saiu para entrega. Acompanhe pelo aplicativo da loja.", link: "", golpe: false,
      porque: "Se você fez a compra, é normal: não pede dados e manda olhar no aplicativo oficial que você já usa." },
    { de: "Janela no navegador", texto: "ALERTA! Seu computador está com 5 vírus. Ligue agora para o suporte técnico e informe sua senha.", link: "", golpe: true,
      porque: "Sites não conseguem ver vírus no seu computador. Ninguém do suporte precisa da sua senha." }
  ];
  const respostas = {};
  function desenharCartoes() {
    $("#cartoes").innerHTML = MENSAGENS.map((m, i) => {
      const r = respostas[i];
      return '<article class="msg-cartao"><span class="de">' + esc(m.de) + '</span><div class="bolha">' + esc(m.texto) + (m.link ? " <u>" + esc(m.link) + "</u>" : "") + "</div>" +
        (r === undefined
          ? '<div class="botoes"><button class="botao escuro pequeno" type="button" data-resp="' + i + '" data-golpe="1">É golpe</button><button class="botao contorno pequeno" type="button" data-resp="' + i + '" data-golpe="0">Parece seguro</button></div>'
          : '<div class="resposta ' + (r === m.golpe ? "ok" : "erro") + '"><b>' + (r === m.golpe ? "Acertou. " : "Errou. ") + (m.golpe ? "É golpe." : "É segura.") + "</b> " + esc(m.porque) + "</div>") +
        "</article>";
    }).join("");
    const feitas = Object.keys(respostas).length;
    const certas = Object.entries(respostas).filter(([i, r]) => MENSAGENS[i].golpe === r).length;
    const placar = $("#phish-placar");
    placar.className = "msg" + (feitas === MENSAGENS.length ? " ok" : "");
    placar.innerHTML = feitas ? certas + " acertos em " + feitas + " cartões." + (feitas === MENSAGENS.length ? ' <button class="botao contorno pequeno" type="button" id="phish-de-novo">Jogar de novo</button>' : "") : "";
  }
  $("#phishing").addEventListener("click", (e) => {
    const b = e.target.closest("[data-resp]");
    if (b) { respostas[b.dataset.resp] = b.dataset.golpe === "1"; desenharCartoes(); return; }
    if (e.target.id === "phish-de-novo") { Object.keys(respostas).forEach((k) => delete respostas[k]); desenharCartoes(); }
  });
  desenharCartoes();

  // Teste de senha
  const COMUNS = ["123456", "12345678", "123456789", "1234567890", "12345", "1234", "111111", "000000", "123123", "senha", "senha123", "qwerty", "abc123", "password", "brasil", "102030", "654321", "iloveyou", "admin", "flamengo", "corinthians", "palmeiras", "cruzeiro", "atletico"];
  function formatarTempo(seg) {
    if (seg < 1) return "Menos de 1 segundo";
    const u = [["segundo", "segundos", 1], ["minuto", "minutos", 60], ["hora", "horas", 3600], ["dia", "dias", 86400], ["ano", "anos", 31557600]];
    if (seg >= 31557600 * 1e9) return "Mais de 1 bilhão de anos";
    let esc2 = u[0];
    for (const x of u) if (seg >= x[2]) esc2 = x;
    const v = Math.floor(seg / esc2[2]);
    return "Cerca de " + v.toLocaleString("pt-BR") + " " + (v === 1 ? esc2[0] : esc2[1]);
  }
  function testarSenha() {
    const s = $("#senha-teste").value, barra = $("#forca-barra");
    let tam = 0;
    if (/[a-z]/.test(s)) tam += 26;
    if (/[A-Z]/.test(s)) tam += 26;
    if (/[0-9]/.test(s)) tam += 10;
    if (/[^A-Za-z0-9]/.test(s)) tam += 33;
    const comum = COMUNS.includes(semAcento(s).toLowerCase());
    const seg = !s ? 0 : comum ? 0 : Math.pow(tam, s.length) / 2 / 1e10;
    const nivelS = !s ? 0 : comum ? 0 : Math.min(4, Math.floor(Math.log10(seg + 1) / 2.5));
    barra.style.width = (s ? 12 + nivelS * 22 : 0) + "%";
    barra.style.background = ["#c62828", "#e5672b", "#d4a017", "#2f63e0", "#1f8a4c"][nivelS];
    $("#senha-tempo").textContent = !s ? "Digite uma senha" : comum ? "Na hora" : formatarTempo(seg);
    const tipos = [/[a-z]/.test(s) && "minúsculas", /[A-Z]/.test(s) && "maiúsculas", /[0-9]/.test(s) && "números", /[^A-Za-z0-9]/.test(s) && "símbolos"].filter(Boolean);
    $("#senha-detalhe").textContent = !s ? "" : comum
      ? "Essa senha está nas listas de senhas mais usadas. É a primeira que um ataque testa."
      : s.length + " caracteres com " + tipos.join(", ") + ". Dica: uma frase longa, como quatro palavras sem relação, é forte e fácil de lembrar.";
  }
  $("#senha-teste").addEventListener("input", testarSenha);
  testarSenha();

  /* =========================================================
     7. MESA "ESCOLHA UM ITEM" (mesa ilustrada com as peças)
     ========================================================= */
  // Ícones desenhados em SVG (64 x 64), usam a cor do texto (currentColor)
  const ICONE = {
    hdmi: '<path d="M8 50 C 20 50, 22 30, 34 30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M34 22 H56 V34 L52 38 H38 L34 34 Z" fill="currentColor"/><rect x="39" y="27" width="12" height="4" rx="1" fill="#fff"/>',
    vga: '<path d="M6 52 C 18 52, 18 34, 28 34" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M28 22 H60 L56 44 H32 Z" fill="currentColor"/><circle cx="24" cy="33" r="3" fill="currentColor"/><g fill="#fff"><circle cx="37" cy="29" r="1.6"/><circle cx="42" cy="29" r="1.6"/><circle cx="47" cy="29" r="1.6"/><circle cx="52" cy="29" r="1.6"/><circle cx="39" cy="34" r="1.6"/><circle cx="44" cy="34" r="1.6"/><circle cx="49" cy="34" r="1.6"/><circle cx="41" cy="39" r="1.6"/><circle cx="46" cy="39" r="1.6"/></g>',
    fonte: '<rect x="8" y="14" width="44" height="36" rx="4" fill="currentColor"/><circle cx="30" cy="32" r="12" fill="#fff"/><g stroke="currentColor" stroke-width="2.5"><line x1="30" y1="21" x2="30" y2="43"/><line x1="19" y1="32" x2="41" y2="32"/><line x1="22" y1="24" x2="38" y2="40"/><line x1="38" y1="24" x2="22" y2="40"/></g><path d="M52 40 C 58 40, 58 52, 62 52" fill="none" stroke="currentColor" stroke-width="3"/>',
    monitor: '<rect x="6" y="10" width="52" height="34" rx="4" fill="currentColor"/><rect x="10" y="14" width="44" height="26" rx="2" fill="#fff"/><path d="M14 36 L24 26 L30 31 L38 22 L50 36 Z" fill="currentColor" opacity=".35"/><rect x="28" y="44" width="8" height="8" fill="currentColor"/><rect x="18" y="52" width="28" height="4" rx="2" fill="currentColor"/>',
    ram: '<path d="M4 22 H60 V40 H36 V44 H32 V40 H4 Z" fill="currentColor"/><g fill="#fff"><rect x="9" y="26" width="9" height="9" rx="1"/><rect x="21" y="26" width="9" height="9" rx="1"/><rect x="38" y="26" width="9" height="9" rx="1"/><rect x="50" y="26" width="7" height="9" rx="1"/></g><g fill="currentColor"><rect x="6" y="44" width="2" height="5"/><rect x="11" y="44" width="2" height="5"/><rect x="16" y="44" width="2" height="5"/><rect x="21" y="44" width="2" height="5"/><rect x="26" y="44" width="2" height="5"/><rect x="40" y="44" width="2" height="5"/><rect x="45" y="44" width="2" height="5"/><rect x="50" y="44" width="2" height="5"/><rect x="55" y="44" width="2" height="5"/></g>',
    hd: '<rect x="10" y="6" width="44" height="52" rx="5" fill="currentColor"/><circle cx="32" cy="28" r="16" fill="#fff"/><circle cx="32" cy="28" r="4" fill="currentColor"/><path d="M46 48 L36 32" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="46" cy="49" r="3" fill="#fff"/>',
    ssd: '<rect x="8" y="14" width="48" height="36" rx="4" fill="currentColor"/><rect x="14" y="20" width="22" height="24" rx="2" fill="#fff"/><g fill="currentColor"><rect x="17" y="24" width="16" height="3"/><rect x="17" y="30" width="12" height="3"/><rect x="17" y="36" width="14" height="3"/></g><rect x="41" y="22" width="10" height="10" rx="1.5" fill="#fff"/>',
    usb: '<rect x="16" y="4" width="32" height="22" rx="3" fill="none" stroke="currentColor" stroke-width="4"/><rect x="22" y="10" width="20" height="8" fill="currentColor"/><path d="M32 30 V58" stroke="currentColor" stroke-width="3.5"/><path d="M32 40 L22 34 V30 M32 48 L42 42 V38" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="22" cy="29" r="3" fill="currentColor"/><rect x="39" y="34" width="6" height="5" fill="currentColor"/><circle cx="32" cy="58" r="4" fill="currentColor"/>',
    pc: '<rect x="18" y="4" width="28" height="56" rx="4" fill="currentColor"/><rect x="22" y="9" width="20" height="5" rx="1" fill="#fff"/><rect x="22" y="17" width="20" height="5" rx="1" fill="#fff"/><circle cx="32" cy="34" r="4" fill="#fff"/><g fill="#fff" opacity=".6"><rect x="23" y="44" width="18" height="2"/><rect x="23" y="48" width="18" height="2"/><rect x="23" y="52" width="18" height="2"/></g>',
    notebook: '<path d="M12 12 H52 V42 H12 Z" fill="currentColor"/><rect x="16" y="16" width="32" height="22" rx="1" fill="#fff"/><path d="M4 44 H60 L56 52 H8 Z" fill="currentColor"/><rect x="26" y="45" width="12" height="2" rx="1" fill="#fff"/>',
    mini: '<rect x="8" y="22" width="48" height="22" rx="5" fill="currentColor"/><circle cx="16" cy="33" r="3" fill="#fff"/><rect x="24" y="30" width="7" height="5" rx="1" fill="#fff"/><rect x="34" y="30" width="7" height="5" rx="1" fill="#fff"/><rect x="45" y="31" width="6" height="3" rx="1" fill="#fff"/><rect x="14" y="44" width="36" height="4" rx="2" fill="currentColor" opacity=".5"/>'
  };
  const svgIcone = (k) => '<svg viewBox="0 0 64 64" aria-hidden="true">' + ICONE[k] + "</svg>";
  const ITENS = [
    { k: "hdmi", nome: "Cabo HDMI", pista: "Leva imagem e som juntos, em alta definição, até a TV ou o monitor.",
      serve: "Ligar computador, videogame ou notebook a TVs e monitores modernos.", problema: "Sem imagem: confira se o cabo está firme e se a TV está na entrada HDMI certa." },
    { k: "vga", nome: "Cabo VGA", pista: "Conector azul com dois parafusos nas laterais. Só leva imagem e é comum em projetores antigos.",
      serve: "Ligar o computador a monitores e projetores mais antigos.", problema: "Cores estranhas ou imagem tremendo: aperte os parafusos e veja se algum pino está torto." },
    { k: "fonte", nome: "Fonte", pista: "Transforma a energia da tomada na energia que as peças do computador usam.",
      serve: "Alimentar placa mãe, processador, discos e placa de vídeo.", problema: "O computador não dá nenhum sinal de vida: a fonte é uma das primeiras suspeitas. Teste com outra que funcione." },
    { k: "monitor", nome: "Monitor", pista: "É por ele que você vê tudo o que o computador está fazendo.",
      serve: "Mostrar a imagem gerada pelo computador.", problema: "Tela preta: confira o cabo de vídeo, a energia e se o computador realmente ligou." },
    { k: "ram", nome: "Memória RAM", pista: "Guarda por pouco tempo o que está sendo usado agora. Quando o computador desliga, ela esquece tudo.",
      serve: "Deixar os programas abertos rápidos. Mais memória permite mais coisas abertas ao mesmo tempo.", problema: "O computador apita e não mostra imagem: muitas vezes a memória está mal encaixada. Retire, limpe os contatos e recoloque." },
    { k: "hd", nome: "HD", pista: "Guarda arquivos em discos que giram lá dentro. Cabe muita coisa, mas é mais lento.",
      serve: "Guardar sistema, programas e arquivos mesmo com o computador desligado.", problema: "Barulho de clique e lentidão: faça a cópia de segurança dos arquivos logo, ele pode estar falhando." },
    { k: "ssd", nome: "SSD", pista: "Guarda arquivos sem nenhuma parte móvel, por isso é muito mais rápido que o modelo com disco.",
      serve: "Fazer o computador ligar e abrir programas em poucos segundos.", problema: "Ficou lento e cheio: libere espaço. Se falhar, troque a peça e restaure a cópia de segurança." },
    { k: "usb", nome: "Porta USB", pista: "Está em quase todo aparelho e liga pendrive, mouse, teclado e carregador.",
      serve: "Conectar periféricos e transferir dados ou energia.", problema: "Dispositivo não reconhecido: teste outra porta e outro cabo antes de culpar o aparelho." },
    { k: "pc", nome: "PC de mesa", pista: "Computador com gabinete separado, onde ficam as peças. É fácil de abrir e trocar componentes.",
      serve: "Trabalho, estudo e jogos, com espaço para melhorar as peças com o tempo.", problema: "Esquentando e lento: poeira acumulada atrapalha a ventilação. Limpe com cuidado e sem o cabo na tomada." },
    { k: "notebook", nome: "Notebook", pista: "Tela, teclado e bateria juntos em um computador que cabe na mochila.",
      serve: "Levar o computador para qualquer lugar.", problema: "Bateria dura pouco: diminua o brilho e feche programas. Toda bateria perde força com os anos." },
    { k: "mini", nome: "Mini desktop", pista: "Computador de mesa tão pequeno que pode ficar preso atrás do monitor.",
      serve: "Escritórios e escolas, ocupando pouco espaço e gastando pouca energia.", problema: "Esquenta: deixe espaço livre em volta e não cubra as saídas de ar." }
  ];
  // Esteira decorativa ao fundo (a lista vai duas vezes para o loop ficar contínuo)
  $("#esteira").innerHTML = ITENS.concat(ITENS).map((it) => svgIcone(it.k)).join("");
  const tampo = $("#tampo"), balao = $("#item-balao");
  tampo.innerHTML = ITENS.map((it, i) => '<button type="button" class="peca" data-peca="' + i + '" aria-label="' + esc(it.nome) + '">' + svgIcone(it.k) + "<span>" + esc(it.nome) + "</span></button>").join("");

  let ordemItens = embaralhar(ITENS.map((_, i) => i)), posItem = 0, alvoItem = -1, acertosItem = 0, tentativasItem = 0, respondeu = false;
  function revelar(i, acertou) {
    const it = ITENS[i];
    $("#item-revela").innerHTML = '<div class="ficha-item"><div class="grande-icone">' + svgIcone(it.k) + "</div><div>" +
      (acertou === undefined ? "" : '<p class="resultado msg ' + (acertou ? "ok" : "erro") + '">' + (acertou ? "Acertou!" : "Era outra peça. A resposta certa está em verde na mesa.") + "</p>") +
      "<h3>" + esc(it.nome) + "</h3><dl><div><dt>O que é</dt><dd>" + esc(it.pista) + "</dd></div><div><dt>Para que serve</dt><dd>" + esc(it.serve) +
      "</dd></div><div><dt>Quando dá problema</dt><dd>" + esc(it.problema) + "</dd></div></dl></div></div>";
  }
  function limparPecas() { $$(".peca", tampo).forEach((p) => p.classList.remove("certa", "errada", "escolhida")); }
  function novaPista() {
    alvoItem = ordemItens[posItem % ordemItens.length]; respondeu = false;
    limparPecas(); tampo.classList.add("modo-pista"); balao.classList.remove("livre");
    $("#item-contador").textContent = "Pista " + ((posItem % ITENS.length) + 1) + " de " + ITENS.length;
    $("#item-pista").textContent = ITENS[alvoItem].pista;
    $("#item-revela").innerHTML = "";
    $("#item-placar").textContent = tentativasItem ? acertosItem + " acertos em " + tentativasItem : "";
  }
  function modoExplorar() {
    alvoItem = -1; limparPecas(); tampo.classList.remove("modo-pista"); balao.classList.add("livre");
    $("#item-contador").textContent = "Modo explorar";
    $("#item-pista").textContent = "Toque em qualquer peça da mesa para conhecer.";
  }
  tampo.addEventListener("click", (e) => {
    const b = e.target.closest("[data-peca]");
    if (!b) return;
    const i = Number(b.dataset.peca);
    if (alvoItem < 0 || respondeu) {
      limparPecas(); b.classList.add("escolhida"); revelar(i);
    } else {
      respondeu = true; tentativasItem++;
      const certo = i === alvoItem;
      if (certo) acertosItem++; else b.classList.add("errada");
      tampo.querySelector('[data-peca="' + alvoItem + '"]').classList.add("certa");
      tampo.classList.remove("modo-pista");
      revelar(alvoItem, certo);
      $("#item-placar").textContent = acertosItem + " acertos em " + tentativasItem;
    }
    $("#item-revela").scrollIntoView({ behavior: calma ? "auto" : "smooth", block: "nearest" });
  });
  $("#item-proximo").addEventListener("click", () => {
    if (alvoItem >= 0 || respondeu) posItem++;
    if (posItem % ITENS.length === 0 && posItem) ordemItens = embaralhar(ordemItens);
    novaPista();
  });
  $("#item-explorar").addEventListener("click", modoExplorar);
  novaPista();

  /* Link direto para a bancada de SQL abre a aba certa */
  if (location.hash === "#sql") { abrirAba($("#aba-sql")); $("#bancada").scrollIntoView(); }
})();
