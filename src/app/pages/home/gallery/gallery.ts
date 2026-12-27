import { Component, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { LANGUAGE } from '../../../data/language';
import { SCREENSHOTS } from '../../../data/screenshots';
import { ScreenshotImage } from '../../../shared/screenshot-image/screenshot-image';

@Component({
  imports: [ScreenshotImage],
  selector: 'app-gallery',
  styleUrl: './gallery.scss',
  templateUrl: './gallery.html',
  host: { '(window:resize)': 'updateScrollable()' },
})
export class Gallery {
  protected readonly language = inject(LANGUAGE);
  protected readonly screenshots = SCREENSHOTS;

  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');

  /** Em telas estreitas a lista rola para o lado, e precisa receber foco para rolar pelo teclado. */
  protected readonly scrollable = signal(false);

  constructor() {
    afterNextRender(() => this.updateScrollable());
  }

  protected updateScrollable(): void {
    const { scrollWidth, clientWidth } = this.list().nativeElement;
    this.scrollable.set(scrollWidth > clientWidth);
  }
}
