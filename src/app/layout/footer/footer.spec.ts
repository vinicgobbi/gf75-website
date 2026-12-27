import { TestBed } from '@angular/core/testing';
import { RELEASE } from '../../data/release';
import { Footer } from './footer';

describe('Footer', () => {
  it('mostra a versão atual, com o link da release', async () => {
    const fixture = TestBed.createComponent(Footer);
    await fixture.whenStable();

    const page = fixture.nativeElement as HTMLElement;
    const link = page.querySelector(`a[href="${RELEASE.url}"]`);
    expect(link?.textContent).toBe(`Version ${RELEASE.version}`);
  });
});
