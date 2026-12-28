/* Firebase falso, só para o teste automático (testes/teste_site.py).
   Imita a parte do SDK "compat" que o site usa. Os dados ficam no localStorage
   (como se fosse o servidor) e as abas se avisam pelo evento "storage". */
(function () {
  const CHAVE = "__fb_falso";
  const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } };
  const gravar = (b) => { localStorage.setItem(CHAVE, JSON.stringify(b)); avisar(); };
  const ouvintes = new Set();
  const avisar = () => setTimeout(() => ouvintes.forEach((f) => f()), 0);
  window.addEventListener("storage", (e) => { if (e.key === CHAVE) avisar(); });
  const erro = (code) => Object.assign(new Error(code), { code: code });
  const TS = { __ts: 1 }, DEL = { __del: 1 };
  const simples = (v) => v && typeof v === "object" && !Array.isArray(v);
  // hora do servidor e "apagar campo" também dentro de mapas (como no Firestore)
  const valor = (v) => v && v.__ts ? { __ms: Date.now() } : (simples(v) && !v.__ms ? comTempo(v) : v);
  const comTempo = (d) => { const o = {}; for (const k in d) { if (d[k] && d[k].__del) continue; o[k] = valor(d[k]); } return o; };
  const vivo = (d) => { if (!d) return d; const o = {}; for (const k in d) { const v = d[k]; o[k] = v && v.__ms ? { toMillis: () => v.__ms } : (simples(v) ? vivo(v) : v); } return o; };
  function mesclar(alvo, d) {
    for (const k in d) {
      if (d[k] && d[k].__del) delete alvo[k];
      else if (simples(d[k]) && !d[k].__ts && simples(alvo[k])) mesclar(alvo[k], d[k]);
      else alvo[k] = valor(d[k]);
    }
    return alvo;
  }
  const colecao = (b, c) => (b[c] = b[c] || {});

  /* ----- autenticação ----- */
  const authOuvintes = new Set();
  let usuario = JSON.parse(sessionStorage.getItem("fb_user") || localStorage.getItem("fb_anon") || "null");
  function trocarUsuario(u, persistir) {
    usuario = u;
    if (u && !u.isAnonymous) sessionStorage.setItem("fb_user", JSON.stringify(u)); else sessionStorage.removeItem("fb_user");
    if (u && u.isAnonymous && persistir) localStorage.setItem("fb_anon", JSON.stringify(u));
    authOuvintes.forEach((f) => setTimeout(() => f(usuario), 0));
  }
  const auth = {
    get currentUser() { return usuario; },
    onAuthStateChanged(f) { authOuvintes.add(f); setTimeout(() => f(usuario), 0); return () => authOuvintes.delete(f); },
    signInAnonymously() { const u = { uid: "anon_" + Math.random().toString(36).slice(2, 10), isAnonymous: true }; trocarUsuario(u, true); return Promise.resolve({ user: u }); },
    signInWithEmailAndPassword(email, senha) {
      const contas = JSON.parse(localStorage.getItem("fb_contas") || "{}");
      if ((email === "moderador@exemplo.com" && senha === "senha-de-teste") || contas[email] === senha) {
        const u = { uid: email === "moderador@exemplo.com" ? "moderador" : "u_" + email.replace(/[^a-z0-9]/g, ""), email: email, isAnonymous: false };
        trocarUsuario(u); return Promise.resolve({ user: u });
      }
      return Promise.reject(erro("auth/invalid-credential"));
    },
    createUserWithEmailAndPassword(email, senha) {
      if (localStorage.getItem("fb_sem_email")) return Promise.reject(erro("auth/operation-not-allowed"));
      const contas = JSON.parse(localStorage.getItem("fb_contas") || "{}");
      if (contas[email]) return Promise.reject(erro("auth/email-already-in-use"));
      contas[email] = senha; localStorage.setItem("fb_contas", JSON.stringify(contas));
      const u = { uid: "moderador", email: email, isAnonymous: false }; trocarUsuario(u); return Promise.resolve({ user: u });
    },
    sendPasswordResetEmail() { return Promise.resolve(); },
    signOut() { trocarUsuario(null); return Promise.resolve(); },
    setPersistence() { return Promise.resolve(); }
  };

  /* ----- banco ----- */
  function refDoc(c, id) {
    return {
      id: id, _c: c,
      get: () => Promise.resolve(foto(c, id)),
      set: (d, op) => { const b = ler(), col = colecao(b, c); col[id] = op && op.merge && col[id] ? mesclar(col[id], d) : comTempo(d); gravar(b); return Promise.resolve(); },
      update: (d) => { const b = ler(); if (!colecao(b, c)[id]) return Promise.reject(erro("not-found")); Object.assign(b[c][id], comTempo(d)); gravar(b); return Promise.resolve(); },
      delete: () => { const b = ler(); delete colecao(b, c)[id]; gravar(b); return Promise.resolve(); },
      onSnapshot(ok) { const f = () => ok(foto(c, id)); ouvintes.add(f); setTimeout(f, 0); return () => ouvintes.delete(f); },
      collection: (sub) => ({ doc: (sid) => refDoc(c + "/" + id + "/" + sub, sid) })
    };
  }
  function foto(c, id) { const d = colecao(ler(), c)[id]; return { id: id, exists: !!d, data: () => vivo(d) }; }
  function consulta(c, filtros, ordem, limite) {
    const rodar = () => {
      let ids = Object.keys(colecao(ler(), c)).sort();
      const b = ler();
      filtros.forEach(([f, v]) => { ids = ids.filter((id) => b[c][id][f] === v); });
      if (ordem) ids.sort((x, y) => (b[c][x][ordem] > b[c][y][ordem] ? 1 : -1));
      if (limite) ids = ids.slice(0, limite);
      return { docs: ids.map((id) => ({ id: id, data: () => vivo(b[c][id]) })) };
    };
    return {
      where: (f, op, v) => consulta(c, filtros.concat([[f, v]]), ordem, limite),
      orderBy: (f) => consulta(c, filtros, f, limite),
      limit: (n) => consulta(c, filtros, ordem, n),
      get: () => Promise.resolve(rodar()),
      onSnapshot(ok) { const f = () => ok(rodar()); ouvintes.add(f); setTimeout(f, 0); return () => ouvintes.delete(f); },
      doc: (id) => refDoc(c, id)
    };
  }
  const banco = {
    collection: (c) => consulta(c, [], null, 0),
    batch() {
      const ops = [];
      return {
        set: (r, d) => ops.push(["set", r, d]), update: (r, d) => ops.push(["update", r, d]), delete: (r) => ops.push(["delete", r]),
        commit() {
          return new Promise((ok, falha) => setTimeout(() => {
            if (ops.some(([t, r, d]) => t === "set" && r._c === "depoimentos" && /FORCAR_ERRO/.test(d.texto))) return falha(erro("permission-denied"));
            const b = ler();
            ops.forEach(([t, r, d]) => {
              const col = colecao(b, r._c);
              if (t === "set") col[r.id] = comTempo(d); else if (t === "update") Object.assign(col[r.id], comTempo(d)); else delete col[r.id];
            });
            gravar(b); ok();
          }, 20));
        }
      };
    },
    runTransaction(fn) {
      const b = ler(), ops = [];
      const t = { get: (r) => Promise.resolve(foto(r._c, r.id)), set: (r, d) => ops.push(["set", r, d]), update: (r, d) => ops.push(["update", r, d]) };
      return Promise.resolve(fn(t)).then(() => {
        if (ops.some(([tp, r]) => tp === "set" && colecao(b, r._c)[r.id])) throw erro("permission-denied");
        ops.forEach(([tp, r, d]) => { const col = colecao(b, r._c); if (tp === "set") col[r.id] = comTempo(d); else Object.assign(col[r.id], comTempo(d)); });
        gravar(b);
      });
    }
  };
  const fs = () => banco;
  fs.FieldValue = { serverTimestamp: () => TS, delete: () => DEL };
  const authFn = () => auth;
  authFn.Auth = { Persistence: { SESSION: "session", LOCAL: "local" } };
  window.firebase = { apps: [], initializeApp(cfg) { this.apps.push(cfg); }, auth: authFn, firestore: fs };
})();
