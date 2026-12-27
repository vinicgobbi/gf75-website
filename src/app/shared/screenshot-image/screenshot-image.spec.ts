import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SCREENSHOTS } from '../../data/screenshots';
import { ScreenshotImage } from './screenshot-image';

async function render(locale: string, priority = false) {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: locale }] });
  const fixture = TestBed.createComponent(ScreenshotImage);
  fixture.componentRef.setInput('screenshot', SCREENSHOTS[0]);
  fixture.componentRef.setInput('sizes', '400px');
  fixture.componentRef.setInput('priority', priority);
  await fixture.whenStable();
  return (fixture.nativeElement as HTMLElement).querySelector('img')!;
}

describe('ScreenshotImage', () => {
  it.each([
    ['en-US', 'en'],
    ['pt-BR', 'pt-BR'],
  ] as const)('em %s, usa a imagem e o texto alternativo do idioma', async (locale, language) => {
    const image = await render(locale);
    const { alt, images } = SCREENSHOTS[0];

    expect(image.alt).toBe(alt[language]);
    expect(image.getAttribute('src')).toBe(images[language].webp.at(-1)?.file);
    expect(image.getAttribute('width')).toBe(`${images[language].width}`);
  });

  it('só carrega de imediato a imagem do topo', async () => {
    expect((await render('en-US')).getAttribute('loading')).toBe('lazy');
    TestBed.resetTestingModule();
    expect((await render('en-US', true)).getAttribute('loading')).toBe('eager');
  });
});
