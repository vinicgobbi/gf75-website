import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  altFor,
  localize,
  parseMetainfo,
  parsePo,
  parseRelease,
  widthsFor,
} from './lib/release.mjs';

const RELEASES = 'https://github.com/vinicgobbi/gf75/releases';
const RAW = 'https://raw.githubusercontent.com/vinicgobbi/gf75/main/data/screenshots';

const asset = (name) => ({
  name,
  size: 10,
  browser_download_url: `${RELEASES}/download/v1.2.3/${name}`,
});
const release = (changes = {}) => ({
  tag_name: 'v1.2.3',
  draft: false,
  prerelease: false,
  published_at: '2026-12-26T19:43:51Z',
  html_url: `${RELEASES}/tag/v1.2.3`,
  assets: [asset('gf75_1.2.3_amd64.deb'), asset('gf75-1.2.3-1.x86_64.rpm'), asset('SHA256SUMS')],
  ...changes,
});

describe('parseRelease', () => {
  it('lê versão, data, link e pacotes', () => {
    const { version, date, url, packages } = parseRelease(release());

    assert.equal(version, '1.2.3');
    assert.equal(date, '2026-12-26');
    assert.equal(url, `${RELEASES}/tag/v1.2.3`);
    assert.deepEqual(packages.deb, {
      name: 'gf75_1.2.3_amd64.deb',
      size: 10,
      url: `${RELEASES}/download/v1.2.3/gf75_1.2.3_amd64.deb`,
    });
    assert.equal(packages.rpm.name, 'gf75-1.2.3-1.x86_64.rpm');
  });

  it('recusa versões de teste e rascunhos', () => {
    assert.throws(() => parseRelease(release({ tag_name: 'v1.2.3-beta.1' })), /estável/);
    assert.throws(() => parseRelease(release({ prerelease: true })), /estável/);
    assert.throws(() => parseRelease(release({ draft: true })), /estável/);
  });

  it('falha se faltar um pacote', () => {
    const assets = [asset('gf75_1.2.3_amd64.deb')];
    assert.throws(() => parseRelease(release({ assets })), /x86_64\.rpm/);
  });

  it('recusa links de fora das releases', () => {
    const html_url = 'https://example.com/v1.2.3';
    assert.throws(() => parseRelease(release({ html_url })), /fora das releases/);
  });
});

const metainfo = (screenshots) => `<?xml version="1.0"?>
<component type="desktop-application">
  <screenshots>${screenshots}</screenshots>
  <releases>
    <release version="1.2.3" date="2026-12-26">
      <description><ul><li>First &amp; best</li><li>Second,
        in two lines</li></ul></description>
      <url type="details">${RELEASES}/tag/v1.2.3</url>
    </release>
    <release version="1.2.2" date="2026-12-20">
      <url type="details">${RELEASES}/tag/v1.2.2</url>
    </release>
  </releases>
</component>`;
const screenshot = `<screenshot type="default">
  <image>${RAW}/main.png</image>
  <image xml:lang="pt">${RAW}/principal.png</image>
  <caption>Main window</caption>
</screenshot>`;

describe('parseMetainfo', () => {
  it('lê os prints dos dois idiomas, com um ou vários itens', () => {
    assert.deepEqual(parseMetainfo(metainfo(screenshot)).screenshots, [
      {
        caption: 'Main window',
        paths: { en: 'data/screenshots/main.png', 'pt-BR': 'data/screenshots/principal.png' },
      },
    ]);
    assert.equal(parseMetainfo(metainfo(screenshot + screenshot)).screenshots.length, 2);
  });

  it('lê os prints da main e da tag de uma versão', () => {
    const { paths } = parseMetainfo(metainfo(screenshot)).screenshots[0];

    for (const tag of ['v0.8.1', 'v1.0.0-beta.1']) {
      const atTag = screenshot.replaceAll('/main/', `/${tag}/`);
      assert.deepEqual(parseMetainfo(metainfo(atTag)).screenshots[0].paths, paths);
    }
  });

  it('recusa prints de outros repositórios e de outras referências', () => {
    const others = [
      ['vinicgobbi/gf75/', 'example/gf75/'],
      ['raw.githubusercontent.com', 'example.com'],
      ...['development', 'main-2', 'v1.2', 'v1.2.3beta', 'refs/heads/main'].map((ref) => [
        '/main/',
        `/${ref}/`,
      ]),
    ];
    for (const [from, to] of others) {
      const other = screenshot.replaceAll(from, to);
      assert.throws(() => parseMetainfo(metainfo(other)), /no repositório do GF75/, to);
    }
  });

  it('lê as versões, com e sem destaques', () => {
    const { releases } = parseMetainfo(metainfo(screenshot));

    assert.deepEqual(releases[0].highlights, ['First & best', 'Second, in two lines']);
    assert.deepEqual(releases[1], {
      version: '1.2.2',
      date: '2026-12-20',
      url: `${RELEASES}/tag/v1.2.2`,
      highlights: [],
    });
  });

  it('falha sem prints ou sem a imagem em português', () => {
    const onlyEnglish = screenshot.replace(/<image xml.*\n/, '');

    assert.throws(() => parseMetainfo(metainfo('')), /não tem prints/);
    assert.throws(() => parseMetainfo(metainfo(onlyEnglish)), /"pt".*Main window/);
  });
});

describe('traduções', () => {
  const po = parsePo(`msgid ""
msgstr "Language: pt_BR\\n"

#: data/app.xml
msgid "Main window"
msgstr "Janela principal"

msgid ""
"Two "
"parts"
msgstr ""
"Duas "
"\\"partes\\""

#, fuzzy
msgid "Doubtful"
msgstr "Duvidoso"

msgid "Missing"
msgstr ""
`);

  it('lê textos de uma ou várias linhas', () => {
    assert.deepEqual(localize('Main window', po), {
      en: 'Main window',
      'pt-BR': 'Janela principal',
    });
    assert.equal(po.get('Two parts'), 'Duas "partes"');
  });

  it('falha se a tradução faltar, estiver vazia ou em dúvida', () => {
    for (const text of ['Unknown', 'Missing', 'Doubtful']) {
      assert.throws(() => localize(text, po), new RegExp(`"${text}"`));
    }
  });
});

describe('prints', () => {
  it('falha se faltar o texto alternativo em um dos idiomas', () => {
    const alt = { en: 'Window', 'pt-BR': 'Janela' };

    assert.equal(altFor('data/main.png', { 'main.png': alt }), alt);
    assert.throws(() => altFor('data/main.png', {}), /main\.png/);
    assert.throws(() => altFor('data/main.png', { 'main.png': { ...alt, 'pt-BR': ' ' } }));
  });

  it('não amplia o original', () => {
    assert.deepEqual(widthsFor(480), [360, 480]);
    assert.deepEqual(widthsFor(560), [360, 480, 560]);
    assert.deepEqual(widthsFor(300), [300]);
  });
});
