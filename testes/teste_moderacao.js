/* WorkTech | teste do filtro de palavras
   Roda o filtro da página e, se o pacote "re2" estiver instalado
   (npm i re2), também as MESMAS expressões que vão nas regras do
   Firestore, com o mesmo motor de expressões que o Google usa (RE2).
   Como rodar:  node testes/teste_moderacao.js */
const path = require("path");
const M = require(path.join(__dirname, "../site/js/moderacao.js"));

let RE2 = null;
try { RE2 = require("re2"); } catch (e) { /* opcional */ }

// Simula as regras: normal() com replace (todas as ocorrências) e matches() de texto inteiro
function permitidoNasRegras(texto, listaExtra) {
  if (listaExtra && !permitidoNasRegras(texto)) return false;
  const m = M.montar(listaExtra || M.PALAVRAS);
  let n = String(texto).toLowerCase();
  m.trocas.forEach(([de, para]) => { n = n.replace(new RE2(de, "g"), para); });
  const t = " " + n + " ";
  const junto = n.replace(new RE2("[^a-z]", "g"), "");
  const inteiro = (p) => new RE2("^(?:" + p + ")$");
  if (m.blocos.some((b) => inteiro(b).test(t))) return false;
  if (inteiro(m.junto).test(junto)) return false;
  return true;
}

const BARRAR = [
  "puta", "P U T A", "p.u.t.a", "PuT4", "pvta", "filho da puta", "filhodaputa", "seu puto",
  "caralho", "caralhoooo", "c4r4lh0", "c a r a l h o", "karalho", "porra", "p0rr4",
  "vai tomar no cu", "c u", "seu merda", "m3rd4", "m e r d a", "fdp", "f d p", "f.d.p", "pqp", "vtnc",
  "você é um idiota", "1d10ta", "imbecil", "otário", "babaca", "fodase", "foda-se", "f0d4", "fudido",
  "viado", "v1ado", "bicha", "macaco", "kct", "xvideos", "fuck you", "f u c k", "buceta", "bvceta",
  "xoxota", "punheta", "sexo", "nudes", "porno", "arrombado", "escroto", "vagabunda", "cuzão", "cuzao",
  "desgraçado", "corno", "nazista", "hitler", "retardado", "linha 1\nputa", "s3x0",
  "pinto", "Rola", "Chibata", "Pauzam", "Palzam", "Pauzão", "Pauzao", "Feio", "Minha pomba", "Minha Rola", "Minha Buceta",
  "Luiz e Feio", "Luiz é feio", "f e i o", "f3i0", "Horroroso", "achei horrível", "ridículo", "nojento", "não gostei",
  "uma porcaria", "muito chato", "que lixo", "péssimo", "biscate", "xana", "sacanagem", "trouxa"
];
const PERMITIR = [
  "computador", "O computador é top", "Gostei muito do estande de redes!", "Aprendi sobre transações em banco de dados",
  "Passei pelo viaduto", "Cursos de informática", "Cuidado com a senha", "Boston", "A bola rolou", "Por razões técnicas",
  "Escutei tudo", "Matemática", "Mata atlântica", "Computação", "Disputa", "Reputação", "Documento", "Acumular",
  "Cuiabá", "Trouxe meu CV", "Sexta-feira foi demais", "Macacão azul", "Cultura", "Executar o programa", "Discutir", "Recursos",
  "Bicharada", "Pintura", "Ótimo trabalho dos alunos", "Robô que te ajuda", "Adorei o robô do algoritmo",
  "Consulta em SQL", "Seguranca dos dados", "Fui ao estande 4 e 5", "Excelente apresentação, parabéns!",
  "Debilitado"
];

const NOMES_BARRAR = ["Rola", "Besta", "Pinto", "Jacinto Pinto", "Tomas Turbando", "Thomas Turbando", "Jacinto Leite Aquino Rego",
  "Paula Tejando", "Oscar Alho", "Cuca Beludo", "Ava Gina", "Otávio Bundasseca", "Paula Noku", "R0la", "P1nto", "B e s t a", "Puta Silva"];
const NOMES_PERMITIR = ["Luiz Fernando", "Ana Paula", "Paulo Roberto", "Carolina Rego", "Mariana Souza", "Rolando Silva", "Paulina Costa",
  "Ana Rolim", "Pauline", "João Pedro", "Maria Eduarda", "Cauã", "Vitória", "Enzo Gabriel", "Débora", "Pietra"];

let falhas = 0;
function conferir(lista, esperado) {
  lista.forEach((t) => {
    const site = M.permitido(t);
    const regras = RE2 ? permitidoNasRegras(t) : site;
    const ok = site === esperado && regras === esperado;
    if (!ok) { falhas++; console.log("FALHOU  " + JSON.stringify(t) + "  página=" + site + " regras=" + regras + " (esperado " + esperado + ")"); }
  });
}
conferir(BARRAR, false);
conferir(PERMITIR, true);
["https://site.com", "veja www.exemplo", "entra em golpe.com agora"].forEach((t) => { if (!M.temLink(t)) { falhas++; console.log("FALHOU link: " + t); } });
["Gostei. Muito bom", "nota 10.5 no quiz"].forEach((t) => { if (M.temLink(t)) { falhas++; console.log("FALHOU falso link: " + t); } });
function conferirNomes(lista, esperado) {
  lista.forEach((t) => {
    const site = M.nomePermitido(t);
    const regras = RE2 ? permitidoNasRegras(t, M.PALAVRAS_NOME) : site;
    if (site !== esperado || regras !== esperado) { falhas++; console.log("FALHOU nome " + JSON.stringify(t) + "  página=" + site + " regras=" + regras + " (esperado " + esperado + ")"); }
  });
}
conferirNomes(NOMES_BARRAR, false);
conferirNomes(NOMES_PERMITIR, true);
const total = BARRAR.length + PERMITIR.length + 5 + NOMES_BARRAR.length + NOMES_PERMITIR.length;
console.log((total - falhas) + " de " + total + " verificações do filtro passaram" + (RE2 ? " (página e regras com RE2)." : " (só página; instale re2 para testar as regras)."));
process.exit(falhas ? 1 : 0);
