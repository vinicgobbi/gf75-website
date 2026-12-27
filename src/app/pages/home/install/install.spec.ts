import { TestBed } from '@angular/core/testing';
import { RELEASE } from '../../../data/release';
import { Install } from './install';

describe('Install', () => {
  it('usa nos comandos os arquivos da última release', async () => {
    const fixture = TestBed.createComponent(Install);
    await fixture.whenStable();

    const page = fixture.nativeElement as HTMLElement;
    const commands = [...page.querySelectorAll('code span')].map((line) => line.textContent);
    expect(commands[0]).toBe(`sudo apt install ./${RELEASE.packages.deb.name}`);
    expect(commands[1]).toBe(`sudo dnf install ./${RELEASE.packages.rpm.name}`);
    expect(commands[2]).toContain(`/v${RELEASE.version}/data/udev/70-gf75.rules`);
    expect(page.querySelector(`a[href="${RELEASE.packages.deb.url}"]`)).not.toBeNull();
    expect(page.querySelector(`a[href="${RELEASE.packages.rpm.url}"]`)).not.toBeNull();
  });
});
