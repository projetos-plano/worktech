/* WorkTech | ferramentas do dia do evento */
(function () {
  "use strict";

  /* =========================================================
     PASSAPORTE
     ========================================================= */
  let visitados = ler("passaporte", []);
  if (!Array.isArray(visitados)) visitados = [];
  function desenharPassaporte() {
    $("#carimbos").innerHTML = WT.estandes.map((e) => {
      const feito = visitados.includes(e.n);
      return '<button type="button" class="carimbo' + (feito ? " feito" : "") + '" data-carimbo="' + e.n + '" aria-pressed="' + feito + '" title="' + esc(e.nome) + '">' +
        "<b>" + String(e.n).padStart(2, "0") + "</b>" + esc(e.curto) + "</button>";
    }).join("");
    const total = WT.estandes.length, n = visitados.length;
    $("#pass-mapa").innerHTML = mapaPercurso({ visitados: visitados, proximo: proximo() });
    atualizarStory();
    $("#pass-barra").style.width = (n / total * 100) + "%";
    $("#pass-texto").textContent = n === total
      ? "Percurso completo! Você conheceu todos os estandes do WorkTech."
      : n + " de " + total + " estandes visitados." + (n ? " Próximo: Estande " + String(proximo()).padStart(2, "0") + "." : " Comece pelo Estande 01.");
  }
  function proximo() { return WT.estandes.map((e) => e.n).find((n) => !visitados.includes(n)); }
  $("#carimbos").addEventListener("click", (e) => {
    const b = e.target.closest("[data-carimbo]");
    if (!b) return;
    const n = Number(b.dataset.carimbo);
    visitados = visitados.includes(n) ? visitados.filter((x) => x !== n) : visitados.concat(n);
    guardar("passaporte", visitados); desenharPassaporte();
  });
  $("#pass-zerar").addEventListener("click", () => { visitados = []; guardar("passaporte", visitados); desenharPassaporte(); });
  desenharPassaporte();

  /* ---------- imagem do passaporte para baixar (js/passaporte_img.js) ---------- */
  const campoNomePass = $("#pass-nome");
  // o nome não fica guardado: sem nome, a imagem mostra o padrão "Percurso do WorkTech / Colégio Plano"
  try { localStorage.removeItem("wt_passaporte_nome"); } catch (e) {}
  campoNomePass.value = "";
  campoNomePass.addEventListener("input", atualizarStory);
  const imagemPassaporte = () => PassaporteImg.gerar(visitados, campoNomePass.value);
  // lê o campo direto: esta função também é chamada antes de campoNomePass existir
  function atualizarStory() { PassaporteImg.story($("#pass-story"), visitados, $("#pass-nome").value); }
  PassaporteImg.pronto.then(atualizarStory);
  window.WT_imagemPassaporte = imagemPassaporte; // usado pelo teste automático
  $("#pass-baixar").addEventListener("click", () => {
    const msg = $("#pass-msg");
    let url = "";
    if (campoNomePass.value.trim() && !PassaporteImg.nomeSeguro(campoNomePass.value)) { msg.className = "msg erro"; msg.textContent = "Esse nome não pode ir na imagem. Escreva o seu nome de verdade."; return; }
    try { url = imagemPassaporte(); } catch (e) { msg.className = "msg"; msg.textContent = "Este navegador não conseguiu gerar a imagem."; return; }
    const a = document.createElement("a");
    a.href = url; a.download = "passaporte_worktech.png";
    document.body.appendChild(a); a.click(); a.remove();
    msg.className = "msg ok"; msg.textContent = "Imagem do passaporte gerada. Se o download não começar, abra a página no navegador do celular e tente de novo.";
  });

  /* =========================================================
     MONTAGEM RELÂMPAGO
     ========================================================= */
  const relogio = $("#mont-relogio"), msgM = $("#mont-msg");
  let inicio = 0, quadro = 0, estado = "parado", tempos = [null, null], contagem = 0;
  const fmt = (ms) => {
    const t = Math.max(0, ms) / 1000, m = Math.floor(t / 60), s = Math.floor(t % 60), d = Math.floor((t * 10) % 10);
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0") + "." + d;
  };
  function tic() { relogio.textContent = fmt(performance.now() - inicio); quadro = requestAnimationFrame(tic); }
  function nome(i) { return $("#nome-" + i).value.trim() || "Competidor " + (i + 1); }
  function zerarMontagem() {
    cancelAnimationFrame(quadro); clearInterval(contagem);
    estado = "parado"; tempos = [null, null];
    relogio.textContent = "00:00.0"; msgM.textContent = ""; msgM.className = "msg";
    [0, 1].forEach((i) => { $("#tempo-" + i).textContent = "00:00.0"; $("#jog-" + i).classList.remove("venceu"); $('[data-parar="' + i + '"]').disabled = true; });
    $("#mont-iniciar").disabled = false;
  }
  function iniciarMontagem() {
    if (estado !== "parado") return;
    zerarMontagem();
    estado = "contando"; $("#mont-iniciar").disabled = true;
    let n = 3; relogio.textContent = n;
    contagem = setInterval(() => {
      n--;
      if (n > 0) { relogio.textContent = n; return; }
      clearInterval(contagem);
      estado = "correndo"; inicio = performance.now();
      [0, 1].forEach((i) => { $('[data-parar="' + i + '"]').disabled = false; });
      msgM.textContent = "Valendo!"; tic();
    }, 800);
  }
  function parar(i) {
    if (estado !== "correndo" || tempos[i] !== null) return;
    tempos[i] = performance.now() - inicio;
    $("#tempo-" + i).textContent = fmt(tempos[i]);
    $('[data-parar="' + i + '"]').disabled = true;
    salvarTempo(nome(i), tempos[i]);
    if (tempos[0] !== null && tempos[1] !== null) {
      cancelAnimationFrame(quadro); estado = "parado";
      relogio.textContent = fmt(Math.max(tempos[0], tempos[1]));
      const v = tempos[0] <= tempos[1] ? 0 : 1;
      $("#jog-" + v).classList.add("venceu");
      msgM.className = "msg ok";
      msgM.textContent = nome(v) + " venceu por " + (Math.abs(tempos[0] - tempos[1]) / 1000).toFixed(1).replace(".", ",") + " segundo(s)!";
      $("#mont-iniciar").disabled = false;
    } else {
      msgM.textContent = nome(i) + " terminou! Esperando o outro competidor.";
    }
  }
  $("#mont-iniciar").addEventListener("click", iniciarMontagem);
  $("#mont-zerar").addEventListener("click", zerarMontagem);
  $$("[data-parar]").forEach((b) => b.addEventListener("click", () => parar(Number(b.dataset.parar))));
  document.addEventListener("keydown", (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    const caixa = $("#montagem").getBoundingClientRect();
    if (caixa.bottom < 0 || caixa.top > innerHeight) return; // só quando a seção está na tela
    if (e.code === "Space") { e.preventDefault(); iniciarMontagem(); }
    if (e.key === "a" || e.key === "A") parar(0);
    if (e.key === "l" || e.key === "L") parar(1);
  });

  function salvarTempo(n, ms) {
    const r = ler("ranking", []);
    const lista = Array.isArray(r) ? r : [];
    lista.push({ n: n, ms: Math.round(ms) });
    lista.sort((a, b) => a.ms - b.ms);
    guardar("ranking", lista.slice(0, 10)); desenharRanking();
  }
  function desenharRanking() {
    const r = ler("ranking", []);
    $("#ranking").innerHTML = Array.isArray(r) && r.length
      ? r.map((x) => "<li><span>" + esc(x.n) + '</span><span class="t">' + fmt(x.ms) + "</span></li>").join("")
      : '<li style="grid-template-columns:1fr" class="sub">Nenhum tempo registrado ainda.</li>';
  }
  $("#rank-limpar").addEventListener("click", () => { guardar("ranking", []); desenharRanking(); });
  desenharRanking();

  /* =========================================================
     PERGUNTAS RÁPIDAS
     ========================================================= */
  const PERGUNTAS = {
    1: [["Os primeiros computadores eram do tamanho de quê?", "De salas inteiras."],
        ["Qual peça é considerada o cérebro do computador?", "O processador, também chamado de CPU."],
        ["Em que peça todas as outras são encaixadas?", "Na placa mãe."]],
    2: [["Quantos dígitos diferentes o sistema binário usa?", "Dois: o 0 e o 1."],
        ["Quantos bits formam um byte?", "8 bits."],
        ["Cite um sistema operacional de computador e um de celular.", "Windows ou Linux no computador; Android no celular, por exemplo."],
        ["Cite um aparelho que tem um computador escondido.", "Celular, TV, carro, micro-ondas, máquina de lavar, entre outros."]],
    3: [["O que é um algoritmo?", "Uma sequência de instruções para resolver um problema."],
        ["Qual tipo de comando faz o programa repetir uma ação?", "Um laço de repetição, como o for ou o while."],
        ["Qual é a primeira etapa para criar um software?", "Entender o problema de quem vai usar."]],
    4: [["Qual aparelho liga vários computadores na mesma rede?", "O switch (ou o roteador)."],
        ["O que o DNS faz?", "Traduz o nome de um site para o endereço do servidor."],
        ["O que o DHCP faz?", "Entrega endereços automaticamente para os aparelhos da rede."]],
    5: [["Qual linguagem monta a estrutura de uma página na internet?", "HTML, uma linguagem de marcação."],
        ["Em SQL, qual comando busca dados de uma tabela?", "SELECT."],
        ["Quando você abre um site, quem pede e quem entrega a página?", "O navegador (cliente) pede e o servidor entrega."]],
    6: [["123456 é uma boa senha?", "Não. É uma das primeiras que um ataque testa."],
        ["O que é phishing?", "Uma mensagem falsa que tenta roubar dados ou dinheiro."],
        ["Qual lei brasileira protege os dados pessoais?", "A LGPD, Lei Geral de Proteção de Dados Pessoais."]],
    7: [["O que um óculos de realidade virtual faz?", "Coloca a pessoa dentro de um ambiente digital, como se ela estivesse lá."],
        ["Cite um uso da inteligência artificial no dia a dia.", "Tradutores, recomendações de vídeos, assistentes de voz, filtros de foto, entre outros."],
        ["A inteligência artificial sempre acerta?", "Não. Ela pode errar e o que ela diz precisa ser conferido."]],
    8: [["Qual cabo leva imagem e som juntos?", "O cabo HDMI."],
        ["Qual é mais rápido: HD ou SSD?", "O SSD, porque não tem partes móveis."],
        ["Qual memória esquece tudo quando o computador desliga?", "A memória RAM."]],
    9: [["Quantos módulos os alunos que apresentam já concluíram?", "Os Módulos I e II."],
        ["Quem apresenta os estandes do WorkTech?", "Os alunos do Curso Técnico em Informática."]]
  };
  let estPerg = 1, idxPerg = 0;
  $("#perg-estandes").innerHTML = WT.estandes.map((e) => '<button type="button" data-pe="' + e.n + '" aria-pressed="' + (e.n === 1) + '" title="' + esc(e.nome) + '">' + String(e.n).padStart(2, "0") + "</button>").join("");
  function mostrarPergunta() {
    const lista = PERGUNTAS[estPerg], p = lista[idxPerg % lista.length];
    const e = WT.estandes[estPerg - 1];
    $("#perg-info").textContent = "Estande " + String(e.n).padStart(2, "0") + ": " + e.nome + " · pergunta " + (idxPerg % lista.length + 1) + " de " + lista.length;
    $("#perg-texto").textContent = p[0];
    $("#perg-resposta").textContent = p[1];
    $("#perg-resposta").classList.add("oculto");
    $("#perg-mostrar").textContent = "Mostrar resposta";
  }
  $("#perg-estandes").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-pe]");
    if (!b) return;
    estPerg = Number(b.dataset.pe); idxPerg = 0;
    $$("[data-pe]").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
    mostrarPergunta();
  });
  $("#perg-mostrar").addEventListener("click", () => {
    const r = $("#perg-resposta"), oculta = r.classList.toggle("oculto");
    $("#perg-mostrar").textContent = oculta ? "Mostrar resposta" : "Esconder resposta";
  });
  $("#perg-proxima").addEventListener("click", () => { idxPerg++; mostrarPergunta(); });
  mostrarPergunta();

})();
