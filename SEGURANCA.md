# Segurança do WorkTech no GitHub

## O que é público e o que não é

| Item | Onde fica | É segredo? |
|---|---|---|
| Configuração do Firebase (`apiKey`, `projectId`...) | `site/js/dados.js` | **Não.** Todo site com Firebase mostra isso no navegador. Quem protege os dados são as regras, o login e a restrição da chave (passo 4). |
| Regras do banco | `firebase/firestore.rules` | Não. Desde a versão 21, não têm email nem senha. |
| Email do moderador | **em nenhum arquivo** | O moderador é reconhecido pelo documento `moderadores/<UID>` no Firestore, criado só por você no console. Ele também não aparece na tela da moderação. |
| Senha do moderador | só no Firebase Auth | **Sim.** Nunca vai para o código, para o banco ou para o GitHub. |
| Telefones do sorteio | Firestore (`participantes`) | Só a moderação e o próprio aparelho que se inscreveu leem. |

## Antes de enviar a versão 21 (na ordem)

1. **Criar o documento do moderador:** Firestore > Dados > `moderadores/<seu UID>` (passo a passo em `firebase/LEIA-ME.md`, seção 0).
2. **Publicar as regras novas:** Firestore > Regras > colar `firebase/firestore.rules` > Publicar.
3. Só depois envie o código novo para o GitHub.

Se o código novo subir antes desses dois passos, a moderação não abre até você fazê-los.

## O email que já foi para o GitHub

Tirar o email dos arquivos protege daqui para frente, mas **as versões antigas continuam no histórico do repositório** (qualquer pessoa pode abrir um commit antigo). Para limpar de vez, o caminho mais simples é recriar o repositório: apagar o atual no GitHub (Settings > Danger Zone > Delete this repository), criar de novo com o mesmo nome e enviar só a versão nova. O endereço do site no GitHub Pages continua o mesmo.

## Proteções no Firebase e no Google

4. **Restringir a chave da API** (Google Cloud Console, projeto worktech-ce09a > APIs e serviços > Credenciais > chave do navegador):
   * Referenciadores HTTP: `https://SEU_USUARIO.github.io/*`, `http://localhost:*/*` e `http://127.0.0.1:*/*`.
   * Restrições de API: **Identity Toolkit API**, **Token Service API** e **Cloud Firestore API**.
5. **Domínios autorizados** (Authentication > Configurações): deixe só `localhost`, os do próprio Firebase e `SEU_USUARIO.github.io`.
6. **Criação de contas fechada** (Authentication > Configurações > Ações do usuário > desmarque Ativar criação).
7. **Verificação em duas etapas** na conta Google dona do Firebase e no GitHub.

## Nos commits

8. GitHub > Settings > Emails: marque **Keep my email addresses private** e **Block command line pushes that expose my email**.
9. Na pasta do projeto: `git config user.email "NUMERO+SEU_USUARIO@users.noreply.github.com"`.

## Conferir antes de cada envio

```
git status
git grep --cached -n "gmail.com"
```

O primeiro não pode mostrar `shots/`, `partes/` nem `.zip`. O segundo não pode mostrar nada.

## Publicação

O projeto já traz `.github/workflows/pages.yml`, que publica **só a pasta `site/`**. Em Settings > Pages, a opção Source precisa estar em **GitHub Actions**.
