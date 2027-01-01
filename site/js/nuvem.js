/* WorkTech | conexão com o Firebase, compartilhada pela Parede, pelo Sorteio e pelo Moderador.
   Nuvem.iniciar()  conecta e entra como visitante anônimo (se ainda não houver ninguém conectado).
   Nuvem.app()      só conecta, sem entrar (usado na página do moderador). */
(function () {
  "use strict";
  let conexao = null;

  function app() {
    const cfg = WT.firebase;
    if (!cfg || !cfg.apiKey) throw new Error("sem-configuracao");
    if (!window.firebase || !firebase.initializeApp) throw new Error("sem-firebase");
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    return firebase;
  }

  function iniciar() {
    if (conexao) return conexao;
    conexao = new Promise((ok, falha) => {
      let fb;
      try { fb = app(); } catch (e) { falha(e); return; }
      const auth = fb.auth();
      const parar = auth.onAuthStateChanged((u) => {
        parar();
        if (u) { ok({ db: fb.firestore(), user: u }); return; }
        auth.signInAnonymously().then((c) => ok({ db: fb.firestore(), user: c.user })).catch(falha);
      }, falha);
    });
    return conexao;
  }

  const agora = () => firebase.firestore.FieldValue.serverTimestamp();
  const negado = (err) => !!err && (err.code === "permission-denied" || /permission/i.test(err.message || ""));
  // escuta config/site ao vivo: parede e inscrições abertas, seções visíveis e dia do evento
  function config(db, aoMudar) {
    return db.collection("config").doc("site").onSnapshot((d) => {
      const c = d.exists ? d.data() : {};
      aoMudar({ paredeAberta: c.paredeAberta !== false, inscricoesAbertas: c.inscricoesAbertas !== false,
        montagemVisivel: c.montagemVisivel !== false, perguntasVisiveis: c.perguntasVisiveis !== false, dia: c.dia,
        siteLiberado: c.siteLiberado !== false, botaoRecarregar: c.botaoRecarregar === true, modeloPassaporte: c.modeloPassaporte === "circuitos" ? "circuitos" : "normal",
        previaEstandes: c.previaEstandes === true, previaPassaporte: c.previaPassaporte === true, previaApresentacao: c.previaApresentacao === true,
        minigames: c.minigames || {} });
    }, () => aoMudar({ paredeAberta: true, inscricoesAbertas: true, montagemVisivel: true, perguntasVisiveis: true }));
  }

  window.Nuvem = { iniciar: iniciar, app: app, agora: agora, negado: negado, config: config };
})();
