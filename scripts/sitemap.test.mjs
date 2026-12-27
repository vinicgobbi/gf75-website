import assert from 'node:assert/strict';
import { it } from 'node:test';
import { buildSitemap } from './lib/sitemap.mjs';

const SITE = 'https://example.com';

it('lista as páginas nos dois idiomas, sem a de erro', () => {
  const sitemap = buildSitemap(SITE, [
    '/',
    '/changelog',
    '/404',
    '/pt-br',
    '/pt-br/changelog',
    '/pt-br/404',
  ]);

  const locations = [...sitemap.matchAll(/<loc>(.*)<\/loc>/g)].map(([, url]) => url);
  assert.deepEqual(locations, [
    `${SITE}/`,
    `${SITE}/pt-br/`,
    `${SITE}/changelog/`,
    `${SITE}/pt-br/changelog/`,
  ]);
  assert.equal(sitemap.match(/hreflang="x-default"/g).length, 4);
});

it('falha se uma página não existir em um dos idiomas', () => {
  assert.throws(() => buildSitemap(SITE, ['/', '/changelog', '/pt-br']), /pt-br\/changelog/);
});
