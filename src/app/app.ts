import { DOCUMENT } from '@angular/common';
import { ApplicationRef, Component, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Vlibras } from '@vinicgobbi/ui/a11y';
import { LANGUAGE } from './data/language';
import { Footer } from './layout/footer/footer';
import { Header } from './layout/header/header';

@Component({
  imports: [Footer, Header, RouterOutlet, Vlibras],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly document = inject(DOCUMENT);

  /** O VLibras traduz do português; na versão em inglês não teria uso. */
  protected readonly hasVlibras = inject(LANGUAGE) === 'pt-BR';

  constructor() {
    const app = inject(ApplicationRef);
    afterNextRender(() => app.whenStable().then(() => this.scrollToFragment()));
  }

  /**
   * Leva à seção do endereço (ex.: /#install) quando a página abre. O roteador regrava o endereço
   * ao iniciar, e com isso o navegador desiste da rolagem que faria sozinho.
   */
  private scrollToFragment(): void {
    const { location, scrollY } = this.document.defaultView!;
    // Se a página já rolou, foi o visitante ou o navegador, ao recarregar ou voltar.
    if (!location.hash || scrollY > 0) return;
    this.document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }

  /** Com o <base>, "#content" levaria à página inicial; aqui só o foco muda de lugar. */
  protected skipTo(event: Event, content: HTMLElement): void {
    event.preventDefault();
    content.focus();
  }
}
