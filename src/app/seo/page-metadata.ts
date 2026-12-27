import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { LANGUAGE, Language } from '../data/language';
import { LANGUAGE_ROOTS } from '../data/language-roots';
import site from '../data/site.json';

const LOCALES: Record<Language, string> = { en: 'en_US', 'pt-BR': 'pt_BR' };
const IMAGES: Record<Language, string> = { en: 'share-en.png', 'pt-BR': 'share-pt-br.png' };
const LANGUAGES = Object.keys(LANGUAGE_ROOTS) as Language[];

/** O que cada rota informa em "data". */
export interface PageData {
  description?: string;
  /** Página de erro: fica fora dos buscadores e não tem versão no outro idioma. */
  notFound?: boolean;
}

/** Título, descrição, endereço canônico, idiomas e Open Graph de cada página. */
@Injectable()
export class PageMetadata extends TitleStrategy {
  private readonly document = inject(DOCUMENT);
  private readonly language = inject(LANGUAGE);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot) ?? 'GF75';
    const { description, notFound } = pageData(snapshot);
    this.title.setTitle(title);

    this.document
      .querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]')
      .forEach((link) => link.remove());
    if (notFound) {
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
      return;
    }
    this.meta.removeTag('name="robots"');

    // Sem parâmetros nem âncora, e com a barra final, como o servidor entrega as páginas.
    const path = snapshot.url.replace(/[?#].*$/, '').replace(/^\/|\/$/g, '');
    const urlIn = (language: Language) =>
      site.url + LANGUAGE_ROOTS[language] + (path ? `${path}/` : '');
    this.addLink({ rel: 'canonical', href: urlIn(this.language) });
    for (const language of LANGUAGES) {
      this.addLink({ rel: 'alternate', hreflang: language, href: urlIn(language) });
    }
    this.addLink({ rel: 'alternate', hreflang: 'x-default', href: urlIn('en') });

    if (description) {
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ property: 'og:description', content: description });
    }
    const alt = $localize`:@@share.alt:GF75: the app window next to the text “Your Aula F75’s lighting, controlled from Linux”`;
    for (const [property, content] of Object.entries({
      'og:type': 'website',
      'og:site_name': 'GF75',
      'og:title': title,
      'og:url': urlIn(this.language),
      'og:locale': LOCALES[this.language],
      'og:image': `${site.url}/${IMAGES[this.language]}`,
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': alt,
    })) {
      this.meta.updateTag({ property, content });
    }
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
  }

  private addLink(attributes: Record<string, string>): void {
    const link = this.document.createElement('link');
    for (const [name, value] of Object.entries(attributes)) link.setAttribute(name, value);
    this.document.head.appendChild(link);
  }
}

/** O "data" da página aberta, que é a rota mais interna. */
export function pageData(snapshot: RouterStateSnapshot): PageData {
  let route: ActivatedRouteSnapshot = snapshot.root;
  while (route.firstChild) route = route.firstChild;
  return route.data;
}
