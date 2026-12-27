import { Component, computed, inject, input } from '@angular/core';
import { LANGUAGE } from '../../data/language';
import { ImageFile, Screenshot } from '../../data/screenshots';

const srcset = (files: ImageFile[]) =>
  files.map(({ file, width }) => `${file} ${width}w`).join(', ');

/**
 * Um print no idioma da página, em AVIF ou WebP. Usa <picture>, que o NgOptimizedImage não
 * atende: ele não oferece mais de um formato.
 */
@Component({
  selector: 'app-screenshot-image',
  template: `
    <picture>
      <source type="image/avif" [attr.srcset]="avif()" [attr.sizes]="sizes()" />
      <img
        [attr.sizes]="sizes()"
        [attr.srcset]="webp()"
        [attr.loading]="priority() ? 'eager' : 'lazy'"
        [attr.fetchpriority]="priority() ? 'high' : null"
        [src]="fallback()"
        [alt]="screenshot().alt[language]"
        [width]="images().width"
        [height]="images().height"
      />
    </picture>
  `,
  styles: `
    img {
      height: auto;
      margin-inline: auto;

      /* Os cantos do print não são transparentes: 15px em 480x700, na mesma proporção. */
      border-radius: 3.1% / 2.1%;

      /* Separa o print do fundo quando os dois são claros, sem mudar o tamanho. */
      outline: 1px solid var(--border);
    }
  `,
})
export class ScreenshotImage {
  readonly screenshot = input.required<Screenshot>();
  readonly sizes = input.required<string>();
  /** Para a imagem do topo da página, que não deve esperar a rolagem. */
  readonly priority = input(false);

  protected readonly language = inject(LANGUAGE);
  protected readonly images = computed(() => this.screenshot().images[this.language]);
  protected readonly avif = computed(() => srcset(this.images().avif));
  protected readonly webp = computed(() => srcset(this.images().webp));
  protected readonly fallback = computed(() => this.images().webp.at(-1)?.file);
}
