import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Header } from './header';

async function render() {
  TestBed.configureTestingModule({ imports: [Header], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Header);
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const page = fixture.nativeElement as HTMLElement;
  const button = page.querySelector<HTMLButtonElement>('[aria-controls="main-menu"]')!;
  const click = async (element: HTMLElement) => {
    element.click();
    await fixture.whenStable();
  };
  return { fixture, page, button, click };
}

describe('Header', () => {
  it('abre e fecha o menu pelo botão', async () => {
    const { button, click } = await render();
    expect(button.getAttribute('aria-expanded')).toBe('false');

    await click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');

    await click(button);
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('fecha o menu ao escolher um link', async () => {
    const { page, button, click } = await render();
    await click(button);

    await click(page.querySelector<HTMLAnchorElement>('.menu__link')!);

    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('fecha o menu com Esc e devolve o foco ao botão', async () => {
    const { fixture, page, button, click } = await render();
    // O jsdom não aplica a media query que mostra o botão em telas estreitas.
    button.style.display = 'inline-flex';
    await click(button);
    page.querySelector<HTMLAnchorElement>('.menu__link')!.focus();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);
  });
});
