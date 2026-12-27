/** Os idiomas do site e o caminho de cada um, igual ao "subPath" do angular.json. */
const LANGUAGES = { en: '/', 'pt-BR': '/pt-br/' };

/** O sitemap das páginas pré-renderizadas, com as versões de cada idioma. */
export function buildSitemap(siteUrl, routes) {
  const available = new Set(routes.map((route) => `${route.replace(/\/$/, '')}/`));
  // As páginas a partir da raiz de cada idioma: "" e "changelog/".
  const pages = [...available]
    .filter((route) => !route.startsWith(LANGUAGES['pt-BR']) && route !== '/404/')
    .map((route) => route.slice(1))
    .sort();

  const urls = pages.flatMap((page) => {
    const versions = Object.entries(LANGUAGES).map(([language, root]) => [language, root + page]);
    for (const [language, path] of versions) {
      if (!available.has(path)) throw new Error(`A página "${path}" não existe em ${language}`);
    }
    const links = [...versions, ['x-default', LANGUAGES.en + page]]
      .map(
        ([language, path]) =>
          `    <xhtml:link rel="alternate" hreflang="${language}" href="${siteUrl}${path}"/>`,
      )
      .join('\n');
    return versions.map(
      ([, path]) => `  <url>\n    <loc>${siteUrl}${path}</loc>\n${links}\n  </url>`,
    );
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}
