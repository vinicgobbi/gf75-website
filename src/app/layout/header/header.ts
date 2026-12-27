import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { ThemeToggle } from '../theme-toggle/theme-toggle';
import { LanguageSwitcher } from '../language-switcher/language-switcher';

/**
 * Os links do menu são comuns (href), sem o roteador: a rolagem até a seção é a do navegador,
 * funciona sem JavaScript e se repete a cada clique. Com o <base> do idioma, também servem para
 * voltar à página inicial a partir de outra página.
 */
@Component({
  imports: [LanguageSwitcher, ThemeToggle],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
  host: { '(document:keydown.escape)': 'dismissMenu()' },
})
export class Header {
  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');

  protected readonly menuOpen = signal(false);

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  /** Esc fecha o menu e devolve o foco ao botão, porque o link focado fica oculto. */
  protected dismissMenu(): void {
    if (!this.menuOpen()) return;
    this.closeMenu();
    this.menuButton().nativeElement.focus();
  }
}
