import { Component, LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, TitleStrategy, provideRouter } from '@angular/router';
import { PageMetadata } from './page-metadata';

@Component({ template: '' })
class Page {}

const SITE = 'https://gf75.vinicgobbi.dev.br';

async function open(locale: string, ...urls: string[]) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: '', component: Page, title: 'Início', data: { description: 'Descrição' } },
        { path: 'changelog', component: Page, title: 'Novidades', data: { description: 'Lista' } },
        { path: '**', component: Page, title: 'Erro', data: { notFound: true } },
      ]),
      { provide: TitleStrategy, useClass: PageMetadata },
      { provide: LOCALE_ID, useValue: locale },
    ],
  });
  for (const url of urls) await TestBed.inject(Router).navigateByUrl(url);
}

const links = (selector: string) =>
  [...document.head.querySelectorAll(selector)].map((link) => link.getAttribute('href'));
const meta = (selector: string) =>
  document.head.querySelector(`meta[${selector}]`)?.getAttribute('content');

describe('PageMetadata', () => {
  it('descreve a página no idioma dela, sem repetir marcas ao navegar', async () => {
    await open('pt-BR', '/', '/changelog?x=1#v0.8.0');

    expect(document.title).toBe('Novidades');
    expect(meta('name="description"')).toBe('Lista');
    expect(meta('property="og:title"')).toBe('Novidades');
    expect(meta('property="og:locale"')).toBe('pt_BR');
    expect(meta('property="og:image"')).toBe(`${SITE}/share-pt-br.png`);
    expect(links('link[rel="canonical"]')).toEqual([`${SITE}/pt-br/changelog/`]);
  });

  it('liga as versões de cada idioma, com o inglês como padrão', async () => {
    await open('en-US', '/');

    expect(links('link[rel="canonical"]')).toEqual([`${SITE}/`]);
    expect(links('link[hreflang="en"]')).toEqual([`${SITE}/`]);
    expect(links('link[hreflang="pt-BR"]')).toEqual([`${SITE}/pt-br/`]);
    expect(links('link[hreflang="x-default"]')).toEqual([`${SITE}/`]);
  });

  it('deixa a página de erro fora dos buscadores', async () => {
    await open('en-US', '/', '/nao-existe');

    expect(meta('name="robots"')).toBe('noindex');
    expect(links('link[rel="canonical"], link[hreflang]')).toEqual([]);

    await TestBed.inject(Router).navigateByUrl('/');
    expect(meta('name="robots"')).toBeUndefined();
  });
});
