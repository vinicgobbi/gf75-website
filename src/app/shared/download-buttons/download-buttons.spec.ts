import { TestBed } from '@angular/core/testing';
import { RELEASE } from '../../data/release';
import { DownloadButtons } from './download-buttons';

async function render(flathubUrl?: string) {
  const fixture = TestBed.createComponent(DownloadButtons);
  if (flathubUrl) fixture.componentRef.setInput('flathubUrl', flathubUrl);
  await fixture.whenStable();
  const page = fixture.nativeElement as HTMLElement;
  return { page, links: [...page.querySelectorAll('a')].map((link) => link.href) };
}

describe('DownloadButtons', () => {
  it('aponta para os pacotes da última release e mostra a versão', async () => {
    const { page, links } = await render();

    expect(links).toEqual([RELEASE.packages.deb.url, RELEASE.packages.rpm.url]);
    expect(page.textContent).toContain(`Version ${RELEASE.version}`);
    expect(page.textContent).toMatch(/\d\.\d MB/);
  });

  it('mostra o Flathub quando houver um link', async () => {
    const { links } = await render('https://flathub.org/apps/exemplo');

    expect(links).toHaveLength(3);
    expect(links[0]).toBe('https://flathub.org/apps/exemplo');
  });
});
