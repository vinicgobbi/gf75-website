# gf75-website

Site do [GF75](https://github.com/vinicgobbi/gf75), aplicativo para Linux que controla a iluminação RGB do teclado Epomaker x Aula F75. Feito em Angular, com a identidade visual da [`@vinicgobbi/ui`](https://github.com/vinicgobbi/vinicgobbi-ui).

O GF75 é um projeto independente, sem vínculo com a Epomaker ou a Aula.

## Instalar

É preciso ter o Node.js 24 ou mais recente e o pnpm.

A `@vinicgobbi/ui` vem do GitHub Packages, que exige autenticação até para pacotes públicos. O [`.npmrc`](.npmrc) do projeto só indica o registro; o token fica na configuração do seu usuário e nunca no repositório.

Uma vez só, adicione esta linha ao `~/.npmrc`, exatamente assim, com a variável no lugar do token:

```ini
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

O token precisa do escopo `read:packages`. Com o GitHub CLI:

```bash
gh auth refresh -s read:packages
export NODE_AUTH_TOKEN=$(gh auth token)
pnpm install
```

## Desenvolvimento

```bash
pnpm start            # http://localhost:4200, em inglês
pnpm start:pt         # o mesmo endereço, em português
pnpm test             # testes do site (Vitest)
pnpm test:scripts     # testes da busca de dados (Node.js)
pnpm lint             # ESLint (angular-eslint)
pnpm format           # formata com o Prettier
pnpm format:check     # só confere a formatação
pnpm build            # gera os dois idiomas em dist/gf75-website/browser/
pnpm run data         # busca de novo os dados da última release do GF75
pnpm i18n:extract     # lista os textos a traduzir em src/locale/messages.json
```

O site é pré-renderizado: o build gera arquivos estáticos, sem servidor Node.

### Dados do GF75

A versão, os pacotes, os prints e as novidades vêm da última release estável do GF75, pelo [`scripts/fetch-release.mjs`](scripts/fetch-release.mjs). O metainfo, as traduções e os prints são lidos na tag dessa release. O resultado fica em `src/generated/`, fora do git.

O `pnpm build` sempre busca os dados. O `pnpm start` e o `pnpm test` só buscam se eles ainda não existirem. Sem token, a API do GitHub aceita 60 pedidos por hora; para aumentar o limite, defina `GITHUB_TOKEN`.

Cada print precisa de um texto alternativo nos dois idiomas em [`screenshots-alt.json`](src/app/data/screenshots-alt.json). A busca falha se faltar um pacote, um print, uma tradução ou um texto alternativo.

### Idiomas

O inglês fica em `/` e o português em `/pt-br/`. Os textos são escritos em inglês no código, com um identificador, e traduzidos em [`src/locale/messages.pt-BR.json`](src/locale/messages.pt-BR.json):

```html
<h2 i18n="@@features.title">Features</h2>
```

O build falha se faltar uma tradução. O `pnpm start` serve um idioma por vez, então o seletor de idioma só funciona no site compilado.

### Busca e compartilhamento

Cada rota informa o título e a descrição em [`app.routes.ts`](src/app/app.routes.ts); o endereço canônico, os idiomas e o Open Graph são montados a partir disso. O `sitemap.xml` é gerado no fim do `pnpm build`, com as páginas pré-renderizadas. Para trocar o domínio, altere [`site.json`](src/app/data/site.json) e [`robots.txt`](public/robots.txt).

Quando o endereço não existe, o [`.htaccess`](public/.htaccess) faz o Apache entregar `/404/index.html`, que está nos dois idiomas, com o status 404.

#### Imagem de compartilhamento

As imagens `public/share-*.png` são capturas de [`share-image.html`](scripts/share-image.html). Para refazê-las, por exemplo se o print principal mudar:

```bash
google-chrome --headless --hide-scrollbars --window-size=1200,630 --virtual-time-budget=8000 \
  --screenshot=public/share-en.png "file://$PWD/scripts/share-image.html"
google-chrome --headless --hide-scrollbars --window-size=1200,630 --virtual-time-budget=8000 \
  --screenshot=public/share-pt-br.png "file://$PWD/scripts/share-image.html#pt-BR"
```

## Publicação

O [`deploy.yml`](.github/workflows/deploy.yml) valida, compila e envia o site à VPS, com o [`deploy-tools`](https://github.com/vinicgobbi/deploy-tools). Ele roda:

- a cada push na `main`;
- por disparo manual, em **Actions › Deploy › Run workflow**;
- uma vez por dia, mas só publica se a versão em `/version.json` for diferente da última release do GF75.

Se a validação ou o build falhar, nada é enviado. Os segredos `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY` e `DEPLOY_HOST_KEY` ficam nas configurações do repositório. Depois de mudar o workflow, confira-o com `deploy-dev check`.

O trabalho é organizado em [issues](https://github.com/vinicgobbi/gf75-website/issues). Cada uma tem uma branch própria, integrada à `development` e depois à `main`. Os commits seguem [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/), e o `cz commit`, do [Commitizen](https://commitizen-tools.github.io/commitizen/), ajuda a escrevê-los.

## Licença

[MIT](LICENSE).
