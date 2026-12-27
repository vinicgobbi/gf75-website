/**
 * Busca a última release estável do GF75 e gera, em src/generated/, os dados e as imagens que o
 * site mostra. O metainfo, as traduções e os prints vêm da tag da release, não da main, para o
 * site não mostrar o que ainda não foi lançado.
 *
 * Uso: node scripts/fetch-release.mjs [--if-missing]
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { argv, env } from 'node:process';
import sharp from 'sharp';
import {
  REPO,
  altFor,
  localize,
  parseMetainfo,
  parsePo,
  parseRelease,
  widthsFor,
} from './lib/release.mjs';

const ROOT = join(import.meta.dirname, '..');
const OUTPUT = join(ROOT, 'src/generated');
const TEMP = `${OUTPUT}.tmp`;
const LANGUAGES = ['en', 'pt-BR'];

async function download(url, headers = {}) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'gf75-website-build', ...headers },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`${url} respondeu ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

/** Gera AVIF e WebP em cada largura. O hash no nome evita imagens antigas em cache. */
async function convert(image, name) {
  const { width, height } = await sharp(image).metadata();
  const hash = createHash('sha256').update(image).digest('hex').slice(0, 8);
  const srcset = (format, options) =>
    Promise.all(
      widthsFor(width).map(async (size) => {
        const file = `screenshots/${name}-${size}.${hash}.${format}`;
        await sharp(image)
          .resize({ width: size })
          .toFormat(format, options)
          .toFile(join(TEMP, 'public', file));
        return { file, width: size };
      }),
    );
  const [avif, webp] = await Promise.all([
    srcset('avif', { quality: 70 }),
    srcset('webp', { quality: 88 }),
  ]);
  return { width, height, avif, webp };
}

async function main() {
  // Só na API: o token evita o limite por IP nos runners e nunca vai para outro endereço.
  const auth = env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {};
  const release = parseRelease(
    JSON.parse(await download(`https://api.github.com/repos/${REPO}/releases/latest`, auth)),
  );
  const atTag = (path) =>
    download(`https://raw.githubusercontent.com/${REPO}/v${release.version}/${path}`);

  const [metainfo, po, alts] = await Promise.all([
    atTag('data/br.dev.vinicgobbi.gf75.metainfo.xml').then((file) => parseMetainfo(`${file}`)),
    atTag('po/pt_BR.po').then((file) => parsePo(`${file}`)),
    readFile(join(ROOT, 'src/app/data/screenshots-alt.json'), 'utf8').then(JSON.parse),
  ]);
  if (metainfo.releases[0]?.version !== release.version) {
    throw new Error(`O metainfo da tag v${release.version} não começa por essa versão`);
  }

  await rm(TEMP, { recursive: true, force: true });
  await mkdir(join(TEMP, 'public/screenshots'), { recursive: true });

  const screenshots = await Promise.all(
    metainfo.screenshots.map(async ({ caption, paths }) => {
      const alt = altFor(paths.en, alts);
      const images = await Promise.all(
        LANGUAGES.map(async (language) => {
          const name = paths[language]
            .split('/')
            .at(-1)
            .replace(/\.\w+$/, '');
          return [language, await convert(await atTag(paths[language]), name)];
        }),
      );
      return { caption: localize(caption, po), alt, images: Object.fromEntries(images) };
    }),
  );
  const changelog = metainfo.releases.map(({ highlights, ...rest }) => ({
    ...rest,
    highlights: highlights.map((text) => localize(text, po)),
  }));

  const save = (file, data) => writeFile(join(TEMP, file), `${JSON.stringify(data, null, 2)}\n`);
  await Promise.all([
    save('release.json', release),
    save('screenshots.json', screenshots),
    save('changelog.json', changelog),
    // Publicado em /version.json: o deploy diário compara com a última release.
    save('public/version.json', { version: release.version }),
  ]);

  // Só troca depois de tudo pronto: uma falha não deixa dados pela metade.
  await rm(OUTPUT, { recursive: true, force: true });
  await rename(TEMP, OUTPUT);
  console.log(
    `GF75 ${release.version}: ${screenshots.length} prints e ${changelog.length} versões`,
  );
}

if (!argv.includes('--if-missing') || !existsSync(OUTPUT)) await main();
