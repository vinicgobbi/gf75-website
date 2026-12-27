import { TestBed } from '@angular/core/testing';
import { CommandBlock } from './command-block';

async function copyWith(writeText: (text: string) => Promise<void>) {
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  const fixture = TestBed.createComponent(CommandBlock);
  fixture.componentRef.setInput('command', 'sudo udevadm control --reload');
  await fixture.whenStable();

  const page = fixture.nativeElement as HTMLElement;
  page.querySelector('button')!.click();
  await fixture.whenStable();
  return page.querySelector('[role="status"]')?.textContent;
}

describe('CommandBlock', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('copia o comando e avisa', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);

    expect(await copyWith(writeText)).toBe('Copied');
    expect(writeText).toHaveBeenCalledWith('sudo udevadm control --reload');
  });

  it('explica o que fazer quando o navegador não deixa copiar', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('negado'));

    expect(await copyWith(writeText)).toContain('Select the text');
  });
});
