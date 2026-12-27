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
pnpm test             # testes (Vitest)
pnpm lint             # ESLint (angular-eslint)
pnpm format           # formata com o Prettier
pnpm format:check     # só confere a formatação
pnpm build            # gera os dois idiomas em dist/gf75-website/browser/
pnpm i18n:extract     # lista os textos a traduzir em src/locale/messages.json
```

O site é pré-renderizado: o build gera arquivos estáticos, sem servidor Node.

### Idiomas

O inglês fica em `/` e o português em `/pt-br/`. Os textos são escritos em inglês no código, com um identificador, e traduzidos em [`src/locale/messages.pt-BR.json`](src/locale/messages.pt-BR.json):

```html
<p i18n="@@home.tagline">Control the lighting of your Aula F75 keyboard on Linux</p>
```

O build falha se faltar uma tradução. O `pnpm start` serve um idioma por vez, então o seletor de idioma só funciona no site compilado.

O trabalho é organizado em [issues](https://github.com/vinicgobbi/gf75-website/issues). Cada uma tem uma branch própria, integrada à `development` e depois à `main`. Os commits seguem [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/), e o `cz commit`, do [Commitizen](https://commitizen-tools.github.io/commitizen/), ajuda a escrevê-los.

## Licença

[MIT](LICENSE).
