import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Vlibras } from '@vinicgobbi/ui/a11y';
import { hasThemeInitScript } from '@vinicgobbi/ui/theme';
import indexHtml from '../index.html' with { loader: 'text' };
import { App } from './app';
import { routes } from './app.routes';
import { LANGUAGE, Language } from './data/language';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] });
  });

  it('o index.html traz o script anti-flash do tema', () => {
    expect(hasThemeInitScript(indexHtml)).toBe(true);
  });

  it('o link de pular leva o foco ao conteúdo', async () => {
    const fixture = TestBed.createComponent(App);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();

    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLAnchorElement>('.skip-link')!.click();

    expect(document.activeElement).toBe(page.querySelector('main'));
  });

  it('rola até a seção do endereço ao abrir a página', async () => {
    const section = document.createElement('section');
    section.id = 'install';
    section.scrollIntoView = vi.fn();
    document.body.appendChild(section);
    location.hash = '#install';

    await TestBed.createComponent(App).whenStable();

    await vi.waitFor(() => expect(section.scrollIntoView).toHaveBeenCalledOnce());
    location.hash = '';
    section.remove();
  });

  it('mostra o nome do app na página inicial', async () => {
    const harness = await RouterTestingHarness.create('/');

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('GF75');
  });

  it.each<[Language, boolean]>([
    ['pt-BR', true],
    ['en', false],
  ])('na versão %s, a presença do VLibras é %s', (language, expected) => {
    TestBed.overrideProvider(LANGUAGE, { useValue: language });
    // Sem o componente de verdade, que carregaria um script externo.
    TestBed.overrideComponent(App, {
      remove: { imports: [Vlibras] },
      add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] },
    });
    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    expect(!!fixture.nativeElement.querySelector('vg-vlibras')).toBe(expected);
  });
});
