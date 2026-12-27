import { registerLocaleData } from '@angular/common';
import pt from '@angular/common/locales/pt';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CHANGELOG } from '../../data/changelog';
import { Changelog } from './changelog';

describe('Changelog', () => {
  it('mostra data, destaques no idioma da página e link de cada versão', async () => {
    registerLocaleData(pt);
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'pt-BR' }] });
    const fixture = TestBed.createComponent(Changelog);
    await fixture.whenStable();

    const items = [...(fixture.nativeElement as HTMLElement).querySelectorAll('.version')];
    expect(
      items.map((item) => ({
        date: item.querySelector('time')?.getAttribute('datetime'),
        url: item.querySelector('a')?.getAttribute('href'),
        highlights: [...item.querySelectorAll('.highlights li')].map((li) => li.textContent),
      })),
    ).toEqual(
      CHANGELOG.map(({ date, url, highlights }) => ({
        date,
        url,
        highlights: highlights.map((highlight) => highlight['pt-BR']),
      })),
    );
    // A data não pode mudar de dia conforme o fuso.
    expect(items[0].querySelector('time')?.textContent).toMatch(
      new RegExp(`^${Number(CHANGELOG[0].date.slice(8))} de `),
    );
  });
});
