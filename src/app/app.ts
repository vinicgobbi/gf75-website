import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from './layout/footer/footer';
import { Header } from './layout/header/header';

@Component({
  imports: [Footer, Header, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  /** Com o <base>, "#content" levaria à página inicial; aqui só o foco muda de lugar. */
  protected skipTo(event: Event, content: HTMLElement): void {
    event.preventDefault();
    content.focus();
  }
}
