import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';

let nextId = 0;

/** Um ou mais comandos de terminal, com um botão que copia todos. */
@Component({
  selector: 'app-command-block',
  styleUrl: './command-block.scss',
  template: `
    <code [id]="id">
      @for (line of lines(); track $index) {
        <span>{{ line }}</span>
      }
    </code>
    <button
      type="button"
      class="btn btn-ghost btn-sm"
      [attr.aria-describedby]="id"
      (click)="copy()"
    >
      <i
        class="bi"
        [class.bi-clipboard]="result() !== 'copied'"
        [class.bi-check2]="result() === 'copied'"
        aria-hidden="true"
      ></i>
      <span i18n="@@command.copy">Copy</span>
    </button>
    <span class="status" role="status">{{ message() }}</span>
  `,
})
export class CommandBlock {
  /** Um comando por linha. */
  readonly command = input.required<string>();

  private readonly document = inject(DOCUMENT);
  protected readonly id = `command-${nextId++}`;
  protected readonly lines = computed(() => this.command().split('\n'));
  protected readonly result = signal<'copied' | 'failed' | null>(null);
  protected readonly message = computed(() => {
    switch (this.result()) {
      case 'copied':
        return $localize`:@@command.copied:Copied`;
      case 'failed':
        return $localize`:@@command.failed:Could not copy. Select the text and copy it.`;
      default:
        return '';
    }
  });

  private timer?: ReturnType<typeof setTimeout>;

  protected async copy(): Promise<void> {
    clearTimeout(this.timer);
    // Limpa antes, para o leitor de tela anunciar de novo uma segunda cópia.
    this.result.set(null);
    try {
      // Sem HTTPS, ou se o navegador negar, a cópia falha e a mensagem explica o que fazer.
      await this.document.defaultView!.navigator.clipboard.writeText(this.command());
      this.result.set('copied');
      this.timer = setTimeout(() => this.result.set(null), 4000);
    } catch {
      this.result.set('failed');
    }
  }
}
