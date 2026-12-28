/* ==========================================================
   WorkTech | filtro de palavras da Parede de depoimentos
   A MESMA lista e as MESMAS regras são usadas:
     1) aqui na página, para avisar o visitante na hora;
     2) nas regras do Firestore (firebase/firestore.rules), geradas por
        ferramentas/gerar_regras.js, para o servidor recusar mesmo que
        alguém tente enviar direto, sem passar pela página.
   Se mudar a lista, rode:  node ferramentas/gerar_regras.js
   e cole o novo firestore.rules na aba Regras do Firestore.

   Como escrever cada item:
     palavra    a palavra inteira (aceita plural: s, es)
     palavra*   qualquer palavra que COMEÇA assim
     ~palavra   também procura com o texto todo junto, sem espaços
                (use só em palavras longas que não aparecem dentro
                de palavras normais)
   O filtro já entende letras separadas (p u t a, p.u.t.a), letras
   repetidas, maiúsculas, acentos e troca por números ou símbolos
   (1 ou ! = i, 0 = o, 3 = e, 4 ou @ = a, 5 ou $ = s, 7 = t, k = c).
   ========================================================== */
(function (raiz) {
  "use strict";

  const PALAVRAS = [
    // conotação sexual
    "puta*", "puto*", "putinh*", "~filhodaput", "~filhadaput", "~caralh", "caralh*", "porra*",
    "~buceta", "bucet*", "bocet*", "~xoxota", "xoxot*", "xota", "xerec*", "~piroca", "piroc*", "pica",
    "cacete*", "penis", "vagina", "sexo", "sexual*", "sexy", "transar", "transou", "transando", "transa",
    "fod*", "fud*", "~punheta", "punhet*", "~siririca", "siririca*", "boquete*", "tesao", "tesud*",
    "nude*", "porn*", "~pornograf", "~xvideo", "xvideo*", "orgia*", "estupr*", "bunda*",
    "suruba*", "quenga*", "vibrador*", "bacanal*", "fetiche*", "erotic*", "~masturb", "masturb*", "~vagina",
    "rola", "rolas", "pinto", "pintos", "chibata*", "pauzao", "pauzam", "palzao", "palzam", "pauzud*", "pauzinh*",
    "~minhapomba", "~suapomba", "~minharola", "~minhapica", "biscate*", "chochot*", "~xochota", "xochot*", "xana", "xaninha",
    "clitoris", "coito", "colhoes", "esporr*", "sacanagem*", "paneleiro*", "queca", "cagar", "cagad*", "peido*",
    // xingamentos
    "~merda", "merda*", "bosta*", "cu", "cuzin*", "~cuzao", "cuzao*", "idiot*", "imbecil*", "otari*",
    "babac*", "estupid*", "cretin*", "desgracad*", "burro", "burra", "besta", "debil", "retardad*", "~arrombad",
    "arrombad*", "~escrot", "escrot*", "corno*", "chifrud*", "vagabund*", "vadia*", "safad*", "piranha",
    "prostitut*", "trouxa*", "jegue*", "fracassad*", "imprestave*", "inutil", "inuteis",
    // depreciativas: não cabem num bilhete sobre o que a pessoa mais gostou
    "feio*", "feia*", "feioso*", "horroros*", "horrivel", "horriveis", "horrend*", "ridicul*", "nojent*", "asqueros*",
    "repugnant*", "pessim*", "porcaria*", "lixo", "lixos", "chato", "chata", "chatos", "chatas", "chatice*", "tosco", "tosca",
    "toscos", "toscas", "medonh*", "mocreia*", "baranga*", "jaburu*", "trubufu*", "ruim", "ruins", "odiei", "odeio",
    "detestei", "detesto", "~naogostei", "~naogosto", "gordo", "gorda", "gordao", "gordona", "baleia",
    // abreviações de xingamento
    "fdp", "pqp", "vsf", "vtnc", "tnc", "vtmnc", "tmnc", "crl", "pnc", "kct", "bct", "ppk",
    // ofensas e preconceito
    "viado", "viada", "viadinh*", "veadinh*", "bicha", "bichona", "sapatao", "sapatona", "boiol*",
    "baitol*", "travec*", "macaco", "macaca", "crioul*", "aleijad*", "mongoloid*", "nazi*", "hitler",
    // em inglês
    "~fuck", "fuck*", "shit*", "bitch*", "dick", "pussy", "~nigg", "nigg*", "asshole", "whore", "slut", "sex",
    // nomes de trocadilho com duplo sentido (texto todo junto)
    "~aquinorego", "~sintoleite", "~cintoleite", "~paulatej", "~cucabelud", "~paunocu", "~paulanocu", "~pitbicha"
  ];

  // Só para o campo NOME (mais rígido): palavras que no texto podem ser normais,
  // como "a bola rola" ou "pinto" (filhote), mas que num nome são brincadeira
  const PALAVRAS_NOME = [
    "pau", "paus", "bilau", "piru", "jeba", "cona", "bimba", "trolha",
    "anal", "chupad*", "boquet*", "buttman", "voyeur*", "~pauduro", "~rolagrossa", "~jacintopinto"
  ];

  // Letras que costumam ser trocadas por outras parecidas
  const LETRA = { c: "[ck]", k: "[ck]", i: "[iy]", y: "[iy]", s: "[sz]", z: "[sz]" };
  // "v" no lugar de "u" só em palavras de 4 letras ou mais (para "CV", de currículo, não virar palavrão)
  const classe = (ch, tamanho) => (ch === "u" && tamanho >= 4) ? "[uv]" : (LETRA[ch] || ch);

  // Normalização: precisa ser IGUAL à função normal() das regras do Firestore
  const TROCAS = [
    ["[áàâãä]", "a"], ["[éèêë]", "e"], ["[íìîï]", "i"], ["[óòôõö]", "o"], ["[úùûü]", "u"], ["ç", "c"],
    ["[1!|]", "i"], ["0", "o"], ["3", "e"], ["[4@]", "a"], ["[5$]", "s"], ["7", "t"]
  ];

  function montar(lista) {
    const soltas = [], juntas = [];
    (lista || PALAVRAS).forEach((item) => {
      let p = item, junto = false;
      if (p[0] === "~") { junto = true; p = p.slice(1); }
      const comeco = p.endsWith("*");
      p = p.replace("*", "");
      const letras = p.split("").map((c) => classe(c, p.length) + "+");
      if (junto) juntas.push(letras.join(""));
      // a palavra toda junta OU com todas as letras separadas (p u t a, p.u.t.a), nunca meio a meio,
      // para "por razões" não virar outra coisa
      else soltas.push("(?:" + letras.join("") + "|" + letras.join("[^a-z]+") + ")" + (comeco ? "[a-z]*" : "(e?[sz])?"));
    });
    // divide em blocos para cada expressão ficar de tamanho moderado
    const blocos = [];
    for (let i = 0; i < soltas.length; i += 20) blocos.push("(?s).*[^a-z](" + soltas.slice(i, i + 20).join("|") + ")[^a-z].*");
    return { blocos: blocos, junto: "(?s).*(" + juntas.join("|") + ").*", trocas: TROCAS };
  }

  // No navegador, o modificador (?s) vira a flag "s" do JavaScript
  const js = (p) => new RegExp("^" + p.replace("(?s)", "") + "$", "s");
  const paraJs = (m) => ({ blocos: m.blocos.map(js), junto: js(m.junto) });
  const REGEX = paraJs(montar(PALAVRAS));
  const REGEX_NOME = paraJs(montar(PALAVRAS_NOME));

  function normal(texto) {
    let t = String(texto).toLowerCase();
    TROCAS.forEach(([de, para]) => { t = t.replace(new RegExp(de, "g"), para); });
    return t;
  }

  function passa(texto, R) {
    const n = normal(texto);
    const comEspaco = " " + n + " ";
    if (R.blocos.some((r) => r.test(comEspaco))) return false;
    if (R.junto.test(n.replace(/[^a-z]/g, ""))) return false;
    return true;
  }
  // true quando o texto pode ser publicado
  const permitido = (texto) => passa(texto, REGEX);
  // nomes passam pelas duas listas
  const nomePermitido = (nome) => passa(nome, REGEX) && passa(nome, REGEX_NOME);

  // Links não são aceitos na parede
  const LINK = /(https?:|www[.]|[.](com|net|org|io|xyz|ly|br)[^a-z])/;
  const temLink = (texto) => LINK.test(normal(texto) + " ");

  const api = { PALAVRAS: PALAVRAS, PALAVRAS_NOME: PALAVRAS_NOME, montar: montar, normal: normal, permitido: permitido, nomePermitido: nomePermitido, temLink: temLink };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Moderacao = api;
})(typeof window !== "undefined" ? window : globalThis);
