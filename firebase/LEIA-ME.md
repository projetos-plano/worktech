# Firebase do WorkTech

O site continua hospedado no GitHub Pages. O Firebase guarda só o que precisa ser igual para todos: a **Parede de depoimentos**, as **inscrições e o resultado do sorteio**, as **configurações** (site liberado ou em breve, parede e inscrições abertas ou fechadas) e o **acesso único do moderador**.

Projeto: **worktech-ce09a** · banco Firestore em **southamerica-east1 (São Paulo)** · login **Anônimo** e **Email/senha** · plano **Spark** (gratuito, sem cartão).

## 0. Criar o acesso do moderador (uma vez)

Não há e-mail nem senha do moderador no código do site nem nas regras. **Moderador é quem tem um documento em `moderadores/{uid}`** no Firestore, e esse documento só você cria, pelo console.

1. **Login por email e senha ativado:** Authentication > **Método de login** > **Email/senha** ativado. Não ative "Link do email".
2. **Conta do moderador:** se ainda não existir, crie em Authentication > **Usuários** > **Adicionar usuário**, com o seu email e uma senha nova (pelo menos 8 caracteres, letras e números). O site não tem mais "Primeiro acesso".
3. **Copie o UID:** em Authentication > **Usuários**, copie o **UID do usuário** da conta do moderador. Copie em vez de digitar (O e 0, l e 1 se confundem).
4. **Crie o documento do moderador:** Firestore > **Dados** > **+ Iniciar coleção** (na primeira coluna, abaixo de "(default)") > ID da coleção `moderadores` > Próxima > **ID do documento: cole o UID** (não use "Código automático") > campo `desde`, tipo string, valor com a data de hoje > **Salvar**.
5. **Feche a criação de contas** (recomendado): Authentication > **Configurações** > **Ações do usuário** > desmarque **Ativar criação (inscrição)** > Salvar. O seu login e os visitantes anônimos continuam funcionando.

Se entrar e aparecer "Este email não tem acesso à moderação", a própria mensagem mostra o código (UID) que precisa estar em `moderadores/`.

Se esquecer a senha: digite o email na tela de login e toque em **Esqueci a senha**. O link chega no email da moderação. Também dá para usar Authentication > Usuários > menu do usuário > **Redefinir senha**.

**Até 4 aparelhos ao mesmo tempo:** a moderação pode ficar aberta em quatro aparelhos (por exemplo, o computador do telão, o seu celular e o de mais dois ajudantes). Um quinto espera até um deles tocar em **Sair**. Se um aparelho for fechado sem sair, a vaga dele fica livre sozinha em até 2 minutos. Fechar a aba também libera a vaga.

## 1. Publicar as regras de segurança (obrigatório a cada versão nova)

Sem isso, o banco fica fechado e a parede, o sorteio e a moderação não funcionam. **Sempre que uma versão nova trouxer um firestore.rules diferente, publique de novo.** (A versão 9 mudou: telão do sorteio e dia do evento de 00 a 31. A versão 21 mudou: moderador por `moderadores/{uid}`, sem email nas regras. A versão 22 só mudou um comentário; publicar de novo não faz mal.)

1. No console do Firebase, abra **Firestore** e vá na aba **Regras**.
2. Apague tudo o que estiver lá.
3. Abra o arquivo `firebase/firestore.rules` deste projeto, copie **todo** o conteúdo e cole.
4. Clique em **Publicar**.

As regras fazem o servidor recusar, mesmo que alguém tente enviar direto sem passar pela página:

* texto ou nome com palavrão, ofensa ou termo sexual, inclusive disfarçado (p u t a, p.u.t.a, números no lugar de letras, letras repetidas);
* links;
* texto com menos de 3 ou mais de 220 letras, nome com mais de 30;
* curso fora da lista do campo Turma;
* mais de um bilhete a cada 30 segundos pelo mesmo aparelho;
* apagar ou editar bilhete (ninguém pode);
* mais de uma denúncia do mesmo aparelho no mesmo bilhete;
* bilhete sem nome, ou nome com trocadilho (Tomas Turbando, Jacinto Pinto…) ou palavras como Rola, Pinto e Besta;
* inscrição no sorteio sem nome completo, sem curso, sem telefone válido ou sem a autorização;
* qualquer pessoa lendo os telefones: só o moderador e o próprio aparelho que se inscreveu leem;
* sortear, apagar, esconder bilhete ou mudar configurações: só o email do moderador, entrando com senha.

Com 3 denúncias, o bilhete fica invisível na parede.

## 2. Testar se a proteção do servidor funciona

1. Abra o site pelo Live Server e vá em **No dia > Parede de depoimentos**. O aviso deve ficar verde: "Parede ao vivo".
2. Cole um bilhete normal. Ele deve aparecer.
3. Agora o teste de quem tenta burlar a página: aperte **F12**, vá na aba **Console**, cole o código abaixo e aperte Enter. Ele tenta gravar um palavrão **direto no banco**, sem o filtro da página.

```js
(async () => {
  const db = firebase.firestore(), uid = firebase.auth().currentUser.uid, ts = firebase.firestore.FieldValue.serverTimestamp();
  const id = String(9999999999999 - Date.now()).padStart(13, "0") + "_teste1";
  const lote = db.batch();
  lote.set(db.collection("limites").doc(uid), { ultimo: ts });
  lote.set(db.collection("depoimentos").doc(id), { texto: "seu m3rd4", nome: "", turma: "", uid: uid, criado: ts, denuncias: 0, visivel: true });
  try { await lote.commit(); console.log("ACEITOU: tem algo errado nas regras"); }
  catch (e) { console.log("RECUSOU (certo):", e.code); }
})();
```

O certo é aparecer **RECUSOU (certo): permission-denied**. Se você colou um bilhete há menos de 30 segundos, espere um pouco antes, para o teste não ser recusado só pelo intervalo.

## 3. Moderação (página admin.html)

* **Telão do sorteio:** o botão **Abrir o telão do sorteio** abre uma guia para o projetor (pode ser outro computador, sem login). Ao tocar em Sortear na moderação, o telão gira devagar por uns 10 segundos com nomes fictícios e famosos e revela o sorteado de verdade, com nome completo e curso.
* **Sorteio:** botão Sortear (nunca repete pessoa nem telefone), telefones escondidos até tocar em "Mostrar telefones" (cuidado se a tela estiver no projetor), remover inscrição, copiar a lista para uma planilha e, depois do evento, **apagar todas as inscrições** (apaga os telefones também).
* **Parede:** esconder, mostrar de novo ou excluir bilhetes. Some na hora, em todos os aparelhos.
* **Configurações:** abrir ou fechar a parede e as inscrições do sorteio, mostrar ou esconder a Montagem relâmpago e as Perguntas rápidas, e o **dia do evento** (de 1 a 31, ou 00 para data a definir; o mês continua abril). O dia muda em todo o site: início, rodapé, contagem regressiva e telão.
* **Sorteio manual:** funciona sem internet e sem login, com nomes colados.

Na página pública e no telão, a lista de sorteados mostra o nome completo e o curso. O telefone nunca aparece.

* **Liberar site:** enquanto a chave **Site liberado para todos** estiver desligada, as páginas públicas mostram a tela **Em breve**. Ela reveza quatro cenas, separadas por uma transição de quadrinho (pontos de retícula em movimento cortado): a apresentação do WorkTech com o contador até o dia do evento (12 segundos; com o dia em 00, conta até 1º de abril), o Como funciona a visita em 4 passos com o mapa da quadra em segredo (10 segundos), o Participe do WorkTech (10 segundos) e o Venha ver de perto com o contador e os botões ainda trancados (12 segundos). A moderação, o telão e o telão do sorteio continuam abrindo. A chave **Botão de recarregar na tela Em breve** mostra, ao lado do contador, um botão para o visitante recarregar a página e ver se o site já abriu; quando a contagem zera, ele pulsa. As chaves **Liberar o botão Ver os estandes** e **Liberar o botão Abrir o passaporte** destravam os botões da quarta cena: o primeiro abre o mapa da quadra com uma pista curtinha de cada estande; o segundo mostra uma prévia animada do passaporte no story. Enquanto uma dessas janelas está aberta, as cenas param de trocar. A chave **Ver o site completo neste aparelho** deixa só o seu navegador ver o site fechado, para conferir. Atenção: a tela Em breve é uma vitrine, não uma tranca. Quem souber mexer no navegador ainda consegue ver o conteúdo, e quem nunca abriu o site pode ver as páginas por um instante antes de a tela aparecer. Enquanto você não mexer nessa chave, o site continua liberado.

* **Minigames:** a aba **Minigames** liga e desliga cada minigame. Desligado, ele some da página Minigames, dos atalhos da página inicial e dos links dos estandes, na hora, para todos. Enquanto você não mexer, todos ficam ligados.

## 4. Recomendado antes do evento

* **Telefones (LGPD):** muitos inscritos são menores de idade. Avise a coordenação de que o sorteio pede telefone só para a entrega do brinde, e apague as inscrições depois do evento.
* **Domínio do site:** em **Authentication > Configurações > Domínios autorizados**, adicione o endereço do GitHub Pages (por exemplo `seuusuario.github.io`).
* **Restringir a chave:** no Google Cloud Console, em **APIs e serviços > Credenciais**, abra a chave do navegador e, em **Restrições de aplicativo**, escolha **Referenciadores HTTP** com:
  * `https://seuusuario.github.io/*`
  * `http://127.0.0.1:5500/*` (Live Server)
  * `http://localhost:5500/*`

  Assim, a chave só funciona a partir do seu site.

## 4.1 Conferência depois de publicar no GitHub Pages

O GitHub Pages serve os arquivos do site; o Firebase guarda as liberações. Os dois funcionam juntos sem servidor próprio. Depois de publicar, confira nesta ordem:

1. **Domínio autorizado** (item acima): sem ele, o login do moderador e o envio na parede e no sorteio falham no endereço `github.io`, mesmo funcionando no Live Server.
2. **Regras publicadas**: cole o conteúdo de `firebase/firestore.rules` em **Firestore > Regras** e clique em **Publicar**. Faça isso de novo sempre que receber uma versão nova do projeto com regras novas.
3. **Teste com dois aparelhos**: entre na moderação pelo computador e abra o site no celular, de preferência fora do Wi-Fi da escola. Desligue um minigame, feche o site, ligue o botão de recarregar: o celular deve mudar ao recarregar a página.
4. **Arquivos novos demoram um pouco**: depois de cada envio para o GitHub, o site novo pode levar alguns minutos para aparecer, e o navegador pode guardar a versão anterior por até 10 minutos. Já as mudanças feitas na moderação valem na hora.

## 5. Mudar a lista de palavras, os cursos ou o email do moderador

* Palavras: `site/js/moderacao.js` (as instruções estão no começo do arquivo). Há uma lista geral e uma lista só para nomes, mais rígida.
* Cursos: `turmasParede` em `site/js/dados.js`.
* Email do moderador: `moderador` em `site/js/dados.js` (e cadastre o usuário no passo 0).

Depois de mudar qualquer um dos dois, rode na pasta do projeto:

```
node ferramentas/gerar_regras.js
```

e repita o passo 1 (colar o novo `firestore.rules` e Publicar). A página e o servidor sempre usam a mesma lista.

## Limites do plano gratuito

Por dia: 20 mil gravações e 50 mil leituras de documentos. A parede mostra os 60 bilhetes mais recentes, o que dá folga para um evento de escola. Se a cota acabar, o banco para até o dia seguinte (não vira cobrança) e a parede passa a funcionar só no aparelho.
