/* ==========================================================
   WorkTech | dados do evento
   Para mudar o site, mude aqui: as páginas leem deste arquivo.
   ========================================================== */
window.WT = {
  evento: {
    nome: "WorkTech",
    escola: "Colégio Plano",
    curso: "Curso Técnico em Informática",
    turmas: ["07", "08", "09"],
    local: "Quadra do colégio",
    // endereço do site (o QR Code em img/qrcode.svg aponta para ele)
    site: "https://projetos-plano.github.io/worktech/",
    siteCurto: "projetos-plano.github.io/worktech",
    // Formato ano, mês, dia. A contagem regressiva usa esta data.
    // O DIA pode ser trocado pelo moderador (Configurações); este é o valor padrão.
    data: "2027-04-26",
    dataTexto: "26 de abril",
    mesTexto: "abril" // o dia pode ser mudado pelo moderador; o mês fica fixo aqui
  },

  /* Percurso em U na quadra: começa no 1 e termina no 9.
     "topo" vai da esquerda para a direita (1 a 4), "lado" fica na lateral direita (o 5)
     e "baixo" volta da direita para a esquerda. */
  percurso: {
    topo: [1, 2, 3, 4],
    lado: [5],
    baixo: [6, 7, 8, 9],
    // fileiras de 4 computadores da prática, uma em cada curva do U (entre o 4 e o 5 e entre o 5 e o 6)
    pcs: 4
  },

  /* Firebase: banco compartilhado da Parede de depoimentos.
     Esta configuração é pública por natureza (identifica o projeto);
     quem protege os dados são as regras em firebase/firestore.rules.
     Deixe apiKey vazio para a parede funcionar só neste aparelho. */
  firebase: {
    apiKey: "AIzaSyDSlr8Bi3kVvn5gSE5tt8aCzilB0WU53_E",
    authDomain: "worktech-ce09a.firebaseapp.com",
    projectId: "worktech-ce09a",
    storageBucket: "worktech-ce09a.firebasestorage.app",
    messagingSenderId: "881054692514",
    appId: "1:881054692514:web:96c3c1fd798c3347e513fb"
  },

  /* Moderador: não há e-mail nem senha aqui. Quem modera é quem tem um documento em
     moderadores/{uid} no Firestore (criado à mão no console do Firebase). Veja firebase/LEIA-ME.md. */

  /* Cursos do campo Turma (Parede de depoimentos e inscrição no sorteio).
     Se mudar aqui, gere de novo as regras: node ferramentas/gerar_regras.js */
  turmasParede: [
    { grupo: "Cursos técnicos", cursos: ["Informática", "Administração", "Enfermagem (técnico)", "Finanças", "Design Gráfico"] },
    { grupo: "Cursos superiores", cursos: ["Direito", "Psicologia", "Enfermagem (superior)", "Fisioterapia"] }
  ],

  /* Os 17 temas */
  temas: [
    { n: 1, estande: 1, nome: "História e evolução dos computadores",
      texto: "Dos primeiros computadores, que ocupavam salas inteiras, até os aparelhos de hoje.",
      disciplina: "Arquitetura de Computadores" },
    { n: 2, estande: 1, nome: "O que há dentro de um PC",
      texto: "Um computador aberto, com as peças identificadas e explicadas: como elas trabalham juntas.",
      disciplina: "Arquitetura de Computadores | Manutenção e Suporte" },
    { n: 3, estande: 2, nome: "Sistema binário e circuitos",
      texto: "Como o computador entende apenas 0 e 1, como letras e números viram código e como circuitos simples tomam decisões.",
      disciplina: "Arquitetura de Computadores | Lógica de Programação" },
    { n: 4, estande: 2, nome: "Sistemas operacionais",
      texto: "O que faz o Windows, o Linux e o Android funcionarem: gerenciar programas, memória e arquivos.",
      disciplina: "Fundamentos de Sistemas Operacionais" },
    { n: 17, estande: 2, nome: "Tecnologia no dia a dia",
      texto: "Os computadores escondidos em celulares, TVs, carros e eletrodomésticos.",
      disciplina: "Fundamentos de Sistemas Operacionais" },
    { n: 5, estande: 3, nome: "Lógica de programação e algoritmos",
      texto: "O que é um algoritmo e como “ensinamos” o computador a resolver problemas, com exemplos em C e em Java.",
      disciplina: "Lógica e Linguagens de Programação | C | Java" },
    { n: 11, estande: 3, nome: "Como nasce um software",
      texto: "Entender o problema, projetar, testar e melhorar, sempre pensando em quem vai usar.",
      disciplina: "Análise e Projeto de Sistemas" },
    { n: 7, estande: 4, nome: "Redes de computadores",
      texto: "Como os computadores se conectam e “conversam”: cabos, roteador, switch e endereços.",
      disciplina: "Fundamentos de Redes" },
    { n: 8, estande: 4, nome: "Servidores e serviços de rede",
      texto: "O que é um servidor e o que ele oferece: nomes de sites (DNS), endereços automáticos (DHCP), email e arquivos compartilhados.",
      disciplina: "Administração de Servidores" },
    { n: 9, estande: 5, nome: "O que há por trás de um site",
      texto: "O caminho entre o clique e a página na tela: cliente, servidor e as linguagens da internet.",
      disciplina: "Programação Web" },
    { n: 6, estande: 5, nome: "Bancos de dados",
      texto: "Onde ficam guardadas as informações de uma escola, de um banco ou de uma rede social. Tabelas e consultas em SQL.",
      disciplina: "Bancos de Dados" },
    { n: 10, estande: 6, nome: "Cibersegurança",
      texto: "Como proteger informações e redes: senhas, criptografia, firewall e os golpes mais comuns.",
      disciplina: "Segurança de Redes" },
    { n: 14, estande: 6, nome: "Privacidade, ética e LGPD",
      texto: "O que são dados pessoais, o que a lei protege e como usar a tecnologia de forma responsável.",
      disciplina: "Ética | Bancos de Dados" },
    { n: 12, estande: 7, nome: "Realidade Virtual e Metaverso",
      texto: "Ambientes digitais imersivos: o que já existe hoje e para onde a tecnologia caminha.",
      disciplina: "Arquitetura, Redes e Programação" },
    { n: 15, estande: 7, nome: "Inteligência Artificial",
      texto: "O que é, onde já aparece no nosso dia a dia e quais são seus limites.",
      disciplina: "Lógica de Programação | Bancos de Dados" },
    { n: 16, estande: 8, nome: "Periféricos, portas e conexões",
      texto: "Cabos, portas e dispositivos: para que serve cada um e como se conectam.",
      disciplina: "Arquitetura de Computadores" },
    { n: 13, estande: 8, nome: "Manutenção e suporte",
      texto: "A “clínica do computador”: problemas comuns, como diagnosticar e resolver.",
      disciplina: "Manutenção e Suporte" }
  ],

  /* Os 9 estandes, na ordem do percurso */
  /* Pistas curtinhas para o mapa da tela Em breve (sem contar o que cada estande apresenta) */
  pistas: {
    1: "Uma viagem no tempo até o computador que você usa hoje.",
    2: "Tudo vira 0 e 1. Até o seu nome.",
    3: "Você dá as ordens. Será que o robô obedece?",
    4: "Como uma mensagem atravessa a rede até chegar em você.",
    5: "O que acontece quando você aperta Enter.",
    6: "Golpe ou verdade? Teste o seu faro.",
    7: "Mundos virtuais e máquinas que aprendem.",
    8: "Uma mesa cheia de peças. Você sabe o nome de cada uma?",
    9: "Para onde a informática pode levar você."
  },

  estandes: [
    { n: 1, curto: "História e PC por dentro", nome: "Do primeiro computador ao PC por dentro",
      ideia: "Veja como os computadores encolheram de salas inteiras até caber no bolso, e abra um PC para conhecer as peças de hoje.",
      voce: ["Linha do tempo dos primeiros computadores até hoje", "Equipamentos antigos e atuais lado a lado", "Um computador aberto, com cada peça explicada"],
      atividades: [] },
    { n: 2, curto: "Como o computador pensa", nome: "Como o computador pensa",
      ideia: "Descubra como tudo vira 0 e 1 e como o sistema operacional organiza isso para você, no computador, no celular, na TV e até no carro.",
      voce: ["Como letras e números viram código binário", "O que Windows, Linux e Android fazem", "Seu nome em binário para levar num marcador de livro"],
      atividades: ["binario"] },
    { n: 3, curto: "Programar e criar software", nome: "Programar e criar software",
      ideia: "Programe um robô humano dando comandos e mexa em programas de verdade nos computadores do estande.",
      voce: ["Seja o programador de um colega que faz papel de robô", "Mude um programa em C e uma janela em Java", "Procure o erro escondido em um programa"],
      atividades: ["algoritmo", "bancada"] },
    { n: 4, curto: "Redes e servidores", nome: "Redes e servidores",
      ideia: "Uma rede de verdade funcionando no estande: veja os computadores trocando mensagens e o que acontece quando um cabo sai.",
      voce: ["Computadores ligados por um switch", "Mensagens e arquivos indo de uma máquina para outra", "Para que servem DNS, DHCP e servidores"],
      atividades: ["rede"] },
    { n: 5, curto: "Por trás de um site", nome: "Por trás de um site",
      ideia: "A página é o que você vê, o banco de dados guarda as informações e o servidor faz tudo chegar à tela.",
      voce: ["O caminho entre o clique e a página", "Consultas em SQL numa tabela de exemplo"],
      atividades: ["sql"] },
    { n: 6, curto: "Segurança e privacidade", nome: "Segurança e privacidade",
      ideia: "Aprenda a reconhecer golpes, criar senhas fortes e entender o que a lei protege nos seus dados.",
      voce: ["Mensagens verdadeiras e falsas para você julgar", "Por que 123456 cai na hora", "O que é a LGPD"],
      atividades: ["phishing"] },
    { n: 7, curto: "RV, metaverso e IA", nome: "Realidade virtual, metaverso e inteligência artificial",
      ideia: "Mundos virtuais onde as pessoas podem estar “presentes”, cada vez mais ligados à inteligência artificial.",
      voce: ["Imagens e vídeos de mundos virtuais", "Onde a inteligência artificial já aparece no dia a dia", "Os limites da inteligência artificial"],
      atividades: [] },
    { n: 8, curto: "Mesa Escolha um item", nome: "Mesa “Escolha um item”",
      ideia: "Escolha uma peça da mesa, tente adivinhar o que é e descubra para que serve e o que fazer quando ela dá problema.",
      voce: ["Cabos, peças, portas e computadores de vários tipos", "Montagem relâmpago: dispute contra o cronômetro"],
      atividades: ["item", "montagem"] },
    { n: 9, curto: "Carreira e o Trilhas", nome: "Carreira e o Trilhas",
      ideia: "Quem já está no curso conta como é estudar informática e que caminhos o curso técnico pode abrir.",
      voce: ["Conversa com os veteranos do curso", "A Parede de depoimentos"],
      atividades: ["parede"] }
  ],

  /* Atividades: nome e onde fica no site */
  atividades: {
    binario:  { nome: "Nome em binário", pagina: "atividades.html#binario" },
    algoritmo:{ nome: "Algoritmo humano", pagina: "atividades.html#algoritmo" },
    bancada:  { nome: "Bancada de práticas", pagina: "atividades.html#bancada" },
    sql:      { nome: "Consultas em SQL", pagina: "atividades.html#bancada" },
    rede:     { nome: "Uma pequena rede", pagina: "atividades.html#rede" },
    phishing: { nome: "Caça ao phishing", pagina: "atividades.html#phishing" },
    tradutor: { nome: "Tradutor do informatiquês", pagina: "atividades.html#tradutor" },
    item:     { nome: "Mesa Escolha um item", pagina: "atividades.html#item" },
    montagem: { nome: "Montagem relâmpago", pagina: "evento.html#montagem" },
    parede:   { nome: "Parede de depoimentos", pagina: "evento.html#parede" }
  }
};
