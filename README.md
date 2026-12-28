# WorkTech | Colégio Plano

Site do **WorkTech**, uma feira de tecnologia do Curso Técnico em Informática do Colégio Plano (Turmas 07, 08 e 09). Na quadra do colégio, os alunos montam estandes e apresentam a informática para a escola inteira.

Todo o conteúdo vem do documento oficial do projeto e do banner do evento.

## O que o site tem

| Página | Para que serve |
|---|---|
| `index.html` | Abertura enxuta: atalhos (passaporte, estandes, minigames, participe), mapa da quadra com o percurso em U e as duas fileiras de computadores da prática, destaque da Parede de depoimentos e do Sorteio de brindes, e o passaporte rápido |
| `estandes.html` (escolha o estande pelos botões de 01 a 09) | Mapa, busca "Onde fala de…?" e os 9 estandes com o que o visitante vai ver em cada um |
| `atividades.html` (Minigames) | Os jogos: Nome em binário (gera imagem para baixar ou imprimir, em minúsculas, iniciais maiúsculas ou maiúsculas, e tem o desafio de decifrar palavras), Algoritmo humano (4 desafios: fácil, médio, difícil e quase impossível), Bancada de práticas (C, Java, SQL no estilo do gerenciador de banco de dados e teste de software), Uma pequena rede (3 demonstrações para o visitante repetir, cabos animados, luzes do switch e ping), Tradutor do informatiquês, Caça ao phishing com teste de senha e a Mesa Escolha um item ilustrada |
| `evento.html` (Participe) | Para usar no dia: Passaporte com mapa e imagem para baixar, cronômetro da Montagem relâmpago com ranking, perguntas rápidas por estande, inscrição no sorteio de brindes e Parede de depoimentos |
| `sorteio_telao.html` | Telão do sorteio para o projetor, controlado pela moderação |
| `telao.html` | Slides automáticos para TV ou projetor: abertura, mapa, os 9 estandes, jogos, passaporte, parede e sorteio, e o QR Code para abrir no celular (também fixo no topo). Na tela Em breve aparece pelo botão Ver a apresentação, quando liberado na moderação. Teclas: setas, espaço (pausa) e F (tela cheia) |

## Como mudar o conteúdo

Quase tudo está em **um único arquivo**: `site/js/dados.js`. Temas, estandes, atividades, situação de cada ideia e a data do evento ficam ali. Mude o arquivo e as páginas se atualizam sozinhas.

A data está em `evento.data` (formato ano, mês e dia). A contagem regressiva usa esse valor.

A ordem dos estandes no mapa está em `percurso`: `topo` (1 a 4, da esquerda para a direita), `lado` (o 5, na lateral direita) e `baixo` (6 a 9, voltando para a esquerda). `pcs` diz quantos computadores ficam em cada curva do U (hoje 4 e 4; use 0 para tirar). Mude os números ali e o mapa se redesenha.

## Parede de depoimentos compartilhada (Firebase)

O site é estático e fica no GitHub Pages. A Parede de depoimentos usa o **Firebase Firestore** (plano gratuito) para todos verem os mesmos bilhetes, ao vivo. Sem internet, ela continua funcionando só no aparelho.

* Filtro de palavrões, ofensas e termos sexuais, inclusive disfarçados, no texto e no nome: roda na página (`site/js/moderacao.js`) e no servidor (`firebase/firestore.rules`), com a mesma lista.
* Um bilhete a cada 30 segundos por aparelho, links bloqueados, denúncia com 3 votos para esconder.
* Sorteio de brindes: o visitante se inscreve (nome completo, curso, telefone e autorização) e o moderador sorteia; ninguém é sorteado duas vezes e o telefone só o moderador vê.
* Página do moderador (`admin.html`, link discreto no rodapé): login com email e senha (moderador é quem tem o documento `moderadores/{uid}` no Firestore; nenhum email no código), até 4 aparelhos ao mesmo tempo, sorteio, moderação da parede, configurações, liberação do site, painel de minigames (enquanto estiver fechado, a tela Em breve reveza quatro cenas com contador e efeito de bug).
* Passo a passo e teste de segurança: `firebase/LEIA-ME.md`.
* Os arquivos do Firebase ficam em `site/js/vendor/` (versão 10.12.2), sem depender de outro servidor.

## Estrutura

```
site/
  index.html, estandes.html, atividades.html, evento.html, telao.html, admin.html
  css/style.css        estilo geral (preto, branco e azul escuro)
  js/dados.js          conteúdo do evento
  js/comum.js          funções usadas por todas as páginas
  js/logo64.js         logo embutida, usada para desenhar as imagens do binário e do passaporte
  js/moderacao.js      lista de palavras proibidas e filtro
  js/nuvem.js          conexão com o Firebase, usada pela parede, pelo sorteio e pela moderação
  js/mural.js          Parede de depoimentos (Firebase ou só no aparelho)
  js/sorteio.js        inscrição no sorteio e lista pública de sorteados
  js/admin.js          página do moderador
  js/vendor/           arquivos oficiais do Firebase
  js/inicio.js, estandes.js, atividades.js, evento.js, telao.js
  img/                 logo do Colégio Plano e ícone WT da guia
firebase/              regras do Firestore e passo a passo do Firebase
ferramentas/           gerar_regras.js: gera as regras a partir da lista de palavras e dos cursos
testes/teste_site.py   teste automático com Playwright (177 verificações)
testes/teste_moderacao.js  teste do filtro de palavras (163 verificações; com "npm i re2" testa também as regras)
.github/workflows/pages.yml   publica a pasta site no GitHub Pages
```

## Como rodar

Não precisa instalar nada. Abra `site/index.html` no navegador ou use o Live Server do VS Code.

As ferramentas do dia (passaporte, ranking, sorteio e mural) e o progresso do robô guardam os dados **só no navegador do aparelho** (localStorage). Nada é enviado para servidor nenhum. Se trocar de aparelho ou limpar o navegador, os dados somem.

## Como publicar no GitHub Pages

1. Crie o repositório e envie os arquivos.
2. Em **Settings > Pages**, escolha **GitHub Actions** como fonte.
3. A cada envio para a branch `main`, o workflow publica a pasta `site`.

## Como testar

```
pip install playwright
playwright install chromium
python testes/teste_site.py
```

O teste abre todas as páginas no computador e no celular, usa cada ferramenta e confere o resultado.

O QR Code do site fica em `site/img/qrcode.svg` e aparece no canto da tela Em breve (em telas grandes) e no telão. Se o endereço do site mudar, gere um QR Code novo e troque também `evento.site` no `dados.js`.

Na moderação, a aba Liberar site tem o botão **Ver site**: abre o site completo numa aba nova, mesmo com o site fechado, sem mudar nada para os visitantes.

No celular (até 700 px) as páginas públicas ganham uma barra de abas fixa embaixo (Início, Estandes, Minigames, Participe), que some enquanto o teclado está aberto; o rodapé fica curto e as dicas de teclado somem em telas de toque.

## Tecnologias

HTML, CSS e JavaScript puro, sem framework e sem servidor. Fontes Sora, Inter e JetBrains Mono (Google Fonts), com fontes do sistema como reserva.

## Segurança

Antes de publicar no GitHub, siga o `SEGURANCA.md`. Desde a versão 21 não há email do moderador em nenhum arquivo nem na tela da moderação, e a moderação pode ficar aberta em até 4 aparelhos ao mesmo tempo.
