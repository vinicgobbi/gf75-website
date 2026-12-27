/** Gera o sitemap.xml a partir das páginas do último build. Roda no fim de "pnpm build". */
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildSitemap } from './lib/sitemap.mjs';

const ROOT = join(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist/gf75-website');

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
const [{ url }, { routes }] = await Promise.all([
  readJson(join(ROOT, 'src/app/data/site.json')),
  readJson(join(DIST, 'prerendered-routes.json')),
]);

await writeFile(join(DIST, 'browser/sitemap.xml'), buildSitemap(url, Object.keys(routes)));
