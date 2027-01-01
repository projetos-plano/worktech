/* WorkTech | gera firebase/firestore.rules a partir de:
     site/js/moderacao.js  (listas de palavras proibidas)
     site/js/dados.js      (cursos do campo Turma)
   Não há e-mail nas regras: moderador é quem tem o documento moderadores/{uid} no Firestore.
   Como usar, na pasta do projeto:  node ferramentas/gerar_regras.js
   Depois cole o conteúdo de firebase/firestore.rules na aba Regras do Firestore e clique em Publicar. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const raiz = path.join(__dirname, "..");
const Moderacao = require(path.join(raiz, "site/js/moderacao.js"));
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(raiz, "site/js/dados.js"), "utf8"), ctx);
const WT = ctx.window.WT;

const aspas = (s) => "'" + s.replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
const lista = (a) => "[" + a.map(aspas).join(", ") + "]";
const cursos = WT.turmasParede.flatMap((g) => g.cursos);
const M = Moderacao.montar(Moderacao.PALAVRAS);
const N = Moderacao.montar(Moderacao.PALAVRAS_NOME);
const trocas = M.trocas.map(([de, para]) => ".replace(" + aspas(de) + ", " + aspas(para) + ")").join("\n        ");
const testes = (m) => m.blocos.map((b) => "!t.matches(" + aspas(b) + ")").join("\n        && ") + "\n        && !junto.matches(" + aspas(m.junto) + ")";
const LETRAS = "A-Za-zÀ-ÖØ-öø-ÿ'";

const regras = `rules_version = '2';

// WorkTech | regras do Firestore (geradas por ferramentas/gerar_regras.js; não edite à mão)
// Coleções:
//   depoimentos/{id}                 bilhetes da Parede de depoimentos (públicos)
//   depoimentos/{id}/denuncias/{u}    uma denúncia por aparelho
//   limites/{u}                      hora do último bilhete de cada aparelho (1 a cada 30 s)
//   participantes/{u}                inscrições do sorteio (telefone: só o moderador lê)
//   sorteados/{id}                   resultado do sorteio (público, sem telefone)
//   config/site                      site liberado, parede e inscrições abertas, seções visíveis e dia (leitura pública)
//   telao/sorteio                    o que o telão do sorteio mostra (público, sem telefone)
//   admin/sessao                     aparelhos com a moderação aberta (até 4)
//   moderadores/{uid}                quem modera (criado à mão no console; o site não grava)

service cloud.firestore {
  match /databases/{database}/documents {

    // Mesma normalização do site: minúsculas, sem acento, números e símbolos viram letras
    function normal(s) {
      return s.lower()
        ${trocas};
    }

    // true se o texto não tem palavra proibida (letras soltas ou texto todo junto)
    function semPalavrao(s) {
      let t = ' ' + normal(s) + ' ';
      let junto = normal(s).replace('[^a-z]', '');
      return ${testes(M)};
    }

    // nomes passam também pela lista mais rígida
    function nomeLimpo(s) {
      let t = ' ' + normal(s) + ' ';
      let junto = normal(s).replace('[^a-z]', '');
      return semPalavrao(s)
        && ${testes(N)};
    }

    function semLink(s) {
      return !(normal(s) + ' ').matches('(?s).*(https?:|www[.]|[.](com|net|org|io|xyz|ly|br)[^a-z]).*');
    }

    function logado() { return request.auth != null; }
    // moderador: entrou com email e senha e tem o documento moderadores/{uid}
    function moderador() {
      return request.auth != null
        && request.auth.token.firebase.sign_in_provider == 'password'
        && exists(/databases/$(database)/documents/moderadores/$(request.auth.uid));
    }
    // parede e inscrições ficam abertas até o moderador fechar
    function aberto(campo) {
      return !exists(/databases/$(database)/documents/config/site)
        || get(/databases/$(database)/documents/config/site).data.get(campo, true) != false;
    }

    match /depoimentos/{id} {
      allow read: if resource.data.visivel == true || moderador();

      // criar: sempre junto com limites/{uid}, no mesmo envio
      allow create: if logado()
        && aberto('paredeAberta')
        && request.resource.data.keys().hasOnly(['texto', 'nome', 'turma', 'uid', 'criado', 'denuncias', 'visivel'])
        && request.resource.data.keys().hasAll(['texto', 'nome', 'turma', 'uid', 'criado', 'denuncias', 'visivel'])
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.criado == request.time
        && request.resource.data.denuncias == 0
        && request.resource.data.visivel == true
        && request.resource.data.texto is string
        && request.resource.data.texto.size() >= 3
        && request.resource.data.texto.size() <= 220
        && semPalavrao(request.resource.data.texto)
        && semLink(request.resource.data.texto)
        && request.resource.data.nome is string
        && request.resource.data.nome.size() >= 2
        && request.resource.data.nome.size() <= 30
        && request.resource.data.nome.matches("[${LETRAS} ]*")
        && nomeLimpo(request.resource.data.nome)
        && request.resource.data.turma in ${lista(cursos)}
        // o id começa com a hora invertida (bilhetes novos primeiro); aceita até 1 hora de diferença no relógio
        && id.matches('[0-9]{13}_[a-z0-9]{6}')
        && math.abs((9999999999999 - int(id.split('_')[0])) - request.time.toMillis()) < 3600000
        && getAfter(/databases/$(database)/documents/limites/$(request.auth.uid)).data.ultimo == request.time;

      // denunciar: soma 1 e esconde ao chegar em 3; uma denúncia por aparelho
      allow update: if (logado()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['denuncias', 'visivel'])
        && request.resource.data.denuncias == resource.data.denuncias + 1
        && request.resource.data.visivel == (request.resource.data.denuncias < 3)
        && !exists(/databases/$(database)/documents/depoimentos/$(id)/denuncias/$(request.auth.uid))
        && existsAfter(/databases/$(database)/documents/depoimentos/$(id)/denuncias/$(request.auth.uid)))
        // o moderador pode esconder ou mostrar de novo
        || (moderador() && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['visivel', 'denuncias']));

      allow delete: if moderador();

      match /denuncias/{quem} {
        allow create: if logado()
          && quem == request.auth.uid
          && request.resource.data.keys().hasOnly(['criado'])
          && request.resource.data.criado == request.time
          && getAfter(/databases/$(database)/documents/depoimentos/$(id)).data.denuncias == get(/databases/$(database)/documents/depoimentos/$(id)).data.denuncias + 1;
        allow read, update: if false;
        allow delete: if moderador();
      }
    }

    match /limites/{quem} {
      allow create, update: if logado()
        && quem == request.auth.uid
        && request.resource.data.keys().hasOnly(['ultimo'])
        && request.resource.data.ultimo == request.time
        && (resource == null || request.time > resource.data.ultimo + duration.value(30, 's'));
      allow read, delete: if false;
    }

    // inscrição no sorteio: uma por aparelho; o telefone só o moderador e o próprio aparelho leem
    match /participantes/{quem} {
      allow read: if moderador() || (logado() && quem == request.auth.uid);
      allow create, update: if logado()
        && quem == request.auth.uid
        && aberto('inscricoesAbertas')
        && request.resource.data.keys().hasOnly(['nome', 'turma', 'telefone', 'consentimento', 'uid', 'criado'])
        && request.resource.data.keys().hasAll(['nome', 'turma', 'telefone', 'consentimento', 'uid', 'criado'])
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.criado == request.time
        && request.resource.data.nome is string
        && request.resource.data.nome.size() >= 5
        && request.resource.data.nome.size() <= 60
        && request.resource.data.nome.matches("[${LETRAS}]+( [${LETRAS}]+)+")
        && nomeLimpo(request.resource.data.nome)
        && request.resource.data.turma in ${lista(cursos)}
        && request.resource.data.telefone is string
        && request.resource.data.telefone.matches('[0-9]{10,11}')
        && request.resource.data.consentimento == true;
      allow delete: if moderador() || (logado() && quem == request.auth.uid);
    }

    // resultado do sorteio: todos veem; só o moderador sorteia ou apaga
    match /sorteados/{id} {
      allow read: if true;
      allow create: if moderador()
        && request.resource.data.keys().hasOnly(['nome', 'turma', 'ordem', 'participante', 'criado'])
        && request.resource.data.criado == request.time
        && request.resource.data.ordem is int;
      allow delete: if moderador();
      allow update: if false;
    }

    match /config/site {
      allow read: if true;
      allow write: if moderador()
        && request.resource.data.keys().hasOnly(['paredeAberta', 'inscricoesAbertas', 'montagemVisivel', 'perguntasVisiveis', 'dia', 'siteLiberado', 'botaoRecarregar', 'modeloPassaporte', 'previaEstandes', 'previaPassaporte', 'previaApresentacao', 'minigames'])
        && request.resource.data.get('siteLiberado', true) is bool
        && request.resource.data.get('botaoRecarregar', false) is bool
        && request.resource.data.get('modeloPassaporte', 'normal') in ['normal', 'circuitos']
        && request.resource.data.get('previaEstandes', false) is bool
        && request.resource.data.get('previaPassaporte', false) is bool
        && request.resource.data.get('previaApresentacao', false) is bool
        && request.resource.data.get('minigames', {}) is map
        && request.resource.data.get('minigames', {}).keys().hasOnly(['binario', 'algoritmo', 'bancada', 'rede', 'tradutor', 'phishing', 'item'])
        && request.resource.data.get('minigames', {}).get('binario', true) is bool
        && request.resource.data.get('minigames', {}).get('algoritmo', true) is bool
        && request.resource.data.get('minigames', {}).get('bancada', true) is bool
        && request.resource.data.get('minigames', {}).get('rede', true) is bool
        && request.resource.data.get('minigames', {}).get('tradutor', true) is bool
        && request.resource.data.get('minigames', {}).get('phishing', true) is bool
        && request.resource.data.get('minigames', {}).get('item', true) is bool
        && request.resource.data.paredeAberta is bool
        && request.resource.data.inscricoesAbertas is bool
        && request.resource.data.get('montagemVisivel', true) is bool
        && request.resource.data.get('perguntasVisiveis', true) is bool
        && request.resource.data.get('dia', 26) is int
        && request.resource.data.get('dia', 26) >= 0
        && request.resource.data.get('dia', 26) <= 31;
    }

    // o que o telão do sorteio mostra: só dados públicos (primeiro nome, inicial e curso)
    match /telao/sorteio {
      allow read: if true;
      allow write: if moderador()
        && request.resource.data.keys().hasOnly(['estado', 'nome', 'turma', 'ordem', 'quando'])
        && request.resource.data.estado in ['aguardando', 'girando', 'revelado'];
    }

    match /admin/sessao {
      allow read, write: if moderador();
    }

    // cada um lê só o próprio documento; ninguém grava pelo site
    match /moderadores/{quem} {
      allow read: if logado() && request.auth.uid == quem;
      allow write: if false;
    }
  }
}
`;

fs.mkdirSync(path.join(raiz, "firebase"), { recursive: true });
fs.writeFileSync(path.join(raiz, "firebase/firestore.rules"), regras);
console.log("firebase/firestore.rules gerado (" + regras.length + " caracteres; " + Moderacao.PALAVRAS.length + " + " + Moderacao.PALAVRAS_NOME.length + " itens nas listas).");
