import { Component, LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { LanguageSwitcher } from './language-switcher';

@Component({ template: '' })
class Page {}

async function linkAt(locale: string, url: string) {
  TestBed.configureTestingModule({
    imports: [LanguageSwitcher],
    providers: [
      provideRouter([
        { path: '', component: Page },
        { path: 'changelog', component: Page },
        { path: '**', component: Page, data: { notFound: true } },
      ]),
      { provide: LOCALE_ID, useValue: locale },
    ],
  });
  const fixture = TestBed.createComponent(LanguageSwitcher);
  await TestBed.inject(Router).navigateByUrl(url);
  await fixture.whenStable();

  const links = (fixture.nativeElement as HTMLElement).querySelectorAll('a');
  expect(links).toHaveLength(1);
  return links[0];
}

describe('LanguageSwitcher', () => {
  it.each([
    ['en', '/', '/pt-br/'],
    ['en', '/changelog', '/pt-br/changelog'],
    ['en', '/nao-existe', '/pt-br/'],
    ['pt-BR', '/', '/'],
    ['pt-BR', '/changelog#v0.8.0', '/changelog#v0.8.0'],
  ])('em %s, na página %s, aponta para %s', async (locale, url, expected) => {
    expect((await linkAt(locale, url)).getAttribute('href')).toBe(expected);
  });

  it('identifica o idioma do link para leitores de tela', async () => {
    const link = await linkAt('en', '/');

    expect(link.textContent?.trim()).toBe('Português');
    expect(link.getAttribute('lang')).toBe('pt-BR');
    expect(link.getAttribute('hreflang')).toBe('pt-BR');
  });
});
