import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { hasThemeInitScript } from '@vinicgobbi/ui/theme';
import indexHtml from '../index.html' with { loader: 'text' };
import { App } from './app';
import { routes } from './app.routes';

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
});
