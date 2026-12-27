import { Component, LOCALE_ID, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

/** Idiomas do site e o caminho de cada um, igual ao "subPath" do angular.json. */
const LANGUAGES = [
  { code: 'en', label: 'English', root: '/' },
  { code: 'pt-BR', label: 'Português', root: '/pt-br/' },
];

/**
 * Leva à mesma página no outro idioma. Cada idioma é um build próprio, então o link é comum
 * (href) e recarrega a página, em vez de passar pelo roteador.
 */
@Component({
  selector: 'app-language-switcher',
  template: `
    @for (language of others(); track language.code) {
      <a
        class="btn btn-ghost btn-sm"
        [href]="language.href"
        [attr.lang]="language.code"
        [attr.hreflang]="language.code"
        >{{ language.label }}</a
      >
    }
  `,
})
export class LanguageSwitcher {
  private readonly router = inject(Router);
  private readonly current = inject(LOCALE_ID);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly others = computed(() =>
    LANGUAGES.filter(({ code }) => code !== this.current).map((language) => ({
      ...language,
      href: language.root + this.url().replace(/^\//, ''),
    })),
  );
}
