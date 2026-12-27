import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SCREENSHOTS } from '../../../data/screenshots';
import { Gallery } from './gallery';

describe('Gallery', () => {
  it('mostra todos os prints, com legenda e texto alternativo no idioma da página', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'pt-BR' }] });
    const fixture = TestBed.createComponent(Gallery);
    await fixture.whenStable();

    const figures = [...(fixture.nativeElement as HTMLElement).querySelectorAll('figure')];
    expect(
      figures.map((figure) => ({
        alt: figure.querySelector('img')?.alt,
        caption: figure.querySelector('figcaption')?.textContent,
      })),
    ).toEqual(
      SCREENSHOTS.map(({ alt, caption }) => ({ alt: alt['pt-BR'], caption: caption['pt-BR'] })),
    );
  });

  it('só recebe foco quando a lista rola para o lado', async () => {
    const fixture = TestBed.createComponent(Gallery);
    await fixture.whenStable();
    const list = (fixture.nativeElement as HTMLElement).querySelector('.gallery')!;
    expect(list.hasAttribute('tabindex')).toBe(false);

    // O jsdom não calcula o layout.
    vi.spyOn(list, 'scrollWidth', 'get').mockReturnValue(900);
    vi.spyOn(list, 'clientWidth', 'get').mockReturnValue(300);
    window.dispatchEvent(new Event('resize'));
    await fixture.whenStable();

    expect(list.getAttribute('tabindex')).toBe('0');
  });
});
