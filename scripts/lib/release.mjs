/** Leitura dos dados do GF75: release, metainfo e traduções. Sem rede e sem disco. */
import { XMLParser } from 'fast-xml-parser';

export const REPO = 'vinicgobbi/gf75';
const RAW = `https://raw.githubusercontent.com/${REPO}/`;
/** A main, usada até a 0.8.1, ou a tag de uma versão, e o caminho a partir da raiz. */
const REF_AND_PATH = /^(?:main|v\d+\.\d+\.\d+(?:-[\dA-Za-z.-]+)?)\/(.+)$/;
const RELEASES = `https://github.com/${REPO}/releases/`;

/** Versão, data e pacotes da resposta de "releases/latest". */
export function parseRelease(data) {
  const version = /^v(\d+\.\d+\.\d+)$/.exec(data.tag_name ?? '')?.[1];
  if (!version || data.draft || data.prerelease) {
    throw new Error(`A última release não é uma versão estável: ${data.tag_name}`);
  }
  return {
    version,
    date: isoDate(data.published_at),
    url: releaseUrl(data.html_url),
    packages: {
      deb: findPackage(data.assets, '_amd64.deb'),
      rpm: findPackage(data.assets, '.x86_64.rpm'),
    },
  };
}

function findPackage(assets = [], suffix) {
  const found = assets.filter(({ name }) => name.endsWith(suffix));
  if (found.length !== 1) {
    throw new Error(`Esperado um pacote *${suffix} na release; encontrados: ${found.length}`);
  }
  const [{ name, size, browser_download_url: url }] = found;
  return { name, size, url: releaseUrl(url) };
}

function releaseUrl(url) {
  if (!url?.startsWith(RELEASES)) throw new Error(`Link fora das releases do GF75: ${url}`);
  return url;
}

function isoDate(value) {
  const date = /^\d{4}-\d{2}-\d{2}/.exec(value ?? '')?.[0];
  if (!date) throw new Error(`Data inválida: ${value}`);
  return date;
}

/** Prints e novidades do metainfo. Os textos ficam em inglês, como no arquivo. */
export function parseMetainfo(xml) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@',
    parseTagValue: false,
    isArray: (name) => ['screenshot', 'image', 'release', 'li', 'ul', 'url'].includes(name),
  });
  const component = parser.parse(xml).component;

  const screenshots = (component?.screenshots?.screenshot ?? []).map(({ image, caption }) => {
    const pathFor = (lang) => {
      const found = (image ?? []).find((item) => (item['@xml:lang'] ?? 'en') === lang);
      const url = textOf(found);
      const path = url?.startsWith(RAW) && REF_AND_PATH.exec(url.slice(RAW.length))?.[1];
      if (!path) {
        throw new Error(`Print sem imagem em "${lang}" no repositório do GF75: ${textOf(caption)}`);
      }
      return path;
    };
    return { caption: textOf(caption), paths: { en: pathFor('en'), 'pt-BR': pathFor('pt') } };
  });
  if (!screenshots.length) throw new Error('O metainfo não tem prints');

  const releases = (component?.releases?.release ?? []).map((release) => ({
    version: release['@version'],
    date: isoDate(release['@date']),
    url: releaseUrl(textOf(release.url?.[0])),
    highlights: (release.description?.ul ?? []).flatMap(({ li }) => (li ?? []).map(textOf)),
  }));
  return { screenshots, releases };
}

/** O texto de um elemento, que o parser devolve como string ou, com atributos, como objeto. */
function textOf(node) {
  const text = typeof node === 'object' ? node?.['#text'] : node;
  return text?.replace(/\s+/g, ' ').trim();
}

/** Traduções de um arquivo .po: um Map de msgid para msgstr, sem as marcadas como "fuzzy". */
export function parsePo(source) {
  const messages = new Map();
  for (const block of source.replaceAll('\r\n', '\n').split(/\n\s*\n/)) {
    if (/^#,.*\bfuzzy\b/m.test(block)) continue;
    const fields = {};
    let current;
    for (const line of block.split('\n')) {
      const [, keyword, quoted] = /^(?:(msg\S+)\s+)?(".*")\s*$/.exec(line) ?? [];
      if (quoted === undefined) continue;
      if (keyword) current = keyword;
      fields[current] = (fields[current] ?? '') + JSON.parse(quoted);
    }
    if (fields.msgid && fields.msgstr) messages.set(fields.msgid, fields.msgstr);
  }
  return messages;
}

/** O texto nos dois idiomas do site. Falha se faltar a tradução. */
export function localize(text, translations) {
  const translated = translations.get(text);
  if (!translated) throw new Error(`Sem tradução para "${text}" no pt_BR.po do GF75`);
  return { en: text, 'pt-BR': translated };
}

/** O texto alternativo do print, escrito no site e identificado pelo arquivo em inglês. */
export function altFor(path, alts) {
  const name = path.split('/').at(-1);
  const alt = alts[name];
  if (!alt?.en?.trim() || !alt['pt-BR']?.trim()) {
    throw new Error(`Falta o texto alternativo de "${name}" em src/app/data/screenshots-alt.json`);
  }
  return alt;
}

/** Larguras geradas para um print: as menores que o original e a dele, sem ampliar. */
export function widthsFor(original) {
  return [...[360, 480, 720, 960].filter((width) => width < original), original];
}
