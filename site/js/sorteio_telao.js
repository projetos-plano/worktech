/* WorkTech | telão do sorteio (aberto pela moderação, para o projetor)
   Só mostra: quem sorteia é a moderação. Lê o documento público telao/sorteio:
     { estado: "aguardando" | "girando" | "revelado", nome, turma, ordem }
   Enquanto gira, passam nomes fictícios e famosos (nenhum dado real). No fim aparece
   o sorteado de verdade: nome completo e curso (o telefone nunca vai para o telão). */
(function () {
  "use strict";
  const FICTICIOS = [
    "Chico Bento", "Lionel Messi", "Superman", "Homem de Ferro", "Batman", "Mulher Maravilha", "Capitão América",
    "Thor", "Hulk", "Homem Aranha", "Pantera Negra", "Flash", "Aquaman", "Viúva Negra", "Lanterna Verde",
    "Doutor Estranho", "Wolverine", "Cristiano Ronaldo", "Neymar", "Marta", "Ayrton Senna", "Mônica", "Cebolinha", "Magali"
  ];
  const st = $("#st"), nome = $("#st-nome"), curso = $("#st-curso"), ordem = $("#st-ordem"), estadoTxt = $("#st-estado");
  const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let girando = 0, inicioGiro = 0, pendente = null, ultimoRevelado = "";

  // Tempo do suspense: no mínimo 10 segundos girando, devagar o bastante para ler os personagens,
  // e desacelerando nos últimos segundos antes de revelar
  const GIRO_MINIMO = 10000, PASSO = 420, PASSO_FINAL = 900;
  let lista = [], pos = 0;
  function passo() {
    nome.textContent = lista[pos++ % lista.length];
    const passou = Date.now() - inicioGiro;
    if (pendente && passou >= GIRO_MINIMO) { mostrar(pendente); return; }
    const perto = pendente && GIRO_MINIMO - passou < 3000;
    girando = setTimeout(passo, calma ? 800 : perto ? PASSO_FINAL : PASSO);
  }
  function girar() {
    if (girando) return;
    st.classList.remove("revelado"); st.classList.add("girando");
    curso.textContent = ""; inicioGiro = Date.now(); pendente = null;
    lista = embaralhar(FICTICIOS); pos = 0;
    estadoTxt.textContent = "Sorteando…";
    passo();
  }
  function confete() {
    if (calma) return;
    const caixa = $("#st-confete"), cores = ["#2f63e0", "#ffffff", "#8fb0ff", "#0b2a6f"];
    caixa.innerHTML = Array.from({ length: 40 }, (_, k) =>
      '<i style="left:' + aleatorio(100) + "%;background:" + cores[k % 4] + ";animation-delay:" + (aleatorio(60) / 100) + 's"></i>').join("");
    setTimeout(() => { caixa.innerHTML = ""; }, 3400);
  }
  function mostrar(d) {
    clearTimeout(girando); girando = 0; pendente = null;
    st.classList.remove("girando"); st.classList.add("revelado");
    ordem.textContent = Number(d.ordem) + "º sorteado";
    nome.textContent = d.nome; curso.textContent = d.turma || "";
    estadoTxt.textContent = "Parabéns! Procure a organização do WorkTech.";
    const chave = d.ordem + "|" + d.nome;
    if (chave !== ultimoRevelado) { ultimoRevelado = chave; confete(); }
  }
  function revelar(d) {
    // se o telão está girando, espera o giro mínimo; se abriu agora, mostra direto
    if (girando) pendente = d; else mostrar(d);
  }
  function aguardar() {
    clearTimeout(girando); girando = 0; pendente = null;
    st.classList.remove("girando", "revelado");
    nome.textContent = "Aguardando o sorteio"; curso.textContent = "";
    estadoTxt.textContent = "Pronto. O sorteio começa pela moderação.";
  }

  function desenharLista(docs) {
    // os mais recentes primeiro, para os últimos sorteados nunca ficarem de fora da tela
    $("#st-lista").innerHTML = docs.slice().reverse().slice(0, 10).map((s) => "<span><b>" + Number(s.ordem) + "º</b>" + esc(s.nome) + "</span>").join("");
  }

  $("#st-cheia").addEventListener("click", () => {
    try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
  });
  document.addEventListener("keydown", (e) => { if (e.key === "f" || e.key === "F") $("#st-cheia").click(); });
  let quieto = 0;
  const acordar = () => { st.classList.remove("quieto", "sem-cursor"); clearTimeout(quieto); quieto = setTimeout(() => st.classList.add("quieto", "sem-cursor"), 3000); };
  ["mousemove", "touchstart", "keydown"].forEach((ev) => document.addEventListener(ev, acordar, { passive: true }));
  acordar();

  if (!WT.firebase || !WT.firebase.apiKey) { estadoTxt.textContent = "Sem conexão com o banco."; return; }
  Nuvem.iniciar().then((c) => {
    estadoTxt.textContent = "Pronto. O sorteio começa pela moderação.";
    c.db.collection("telao").doc("sorteio").onSnapshot((d) => {
      const s = d.exists ? d.data() : { estado: "aguardando" };
      if (s.estado === "girando") girar();
      else if (s.estado === "revelado" && s.nome) revelar(s);
      else aguardar();
    }, () => { estadoTxt.textContent = "Não foi possível ler o sorteio. Confira se as regras foram publicadas."; });
    c.db.collection("sorteados").orderBy("ordem").onSnapshot((snap) => desenharLista(snap.docs.map((x) => x.data())), () => {});
  }).catch(() => { estadoTxt.textContent = "Sem conexão com a internet."; });
})();
