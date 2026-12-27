import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { LANGUAGE } from '../../data/language';
import { LANGUAGE_ROOTS } from '../../data/language-roots';
import { pageData } from '../../seo/page-metadata';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'pt-BR', label: 'Português' },
] as const;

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
  private readonly current = inject(LANGUAGE);

  /** A página aberta, a partir da raiz do idioma. A de erro não existe no outro, e leva ao início. */
  private readonly path = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(({ urlAfterRedirects }) =>
        pageData(this.router.routerState.snapshot).notFound ? '' : urlAfterRedirects.slice(1),
      ),
    ),
    { initialValue: '' },
  );

  protected readonly others = computed(() =>
    LANGUAGES.filter(({ code }) => code !== this.current).map((language) => ({
      ...language,
      href: LANGUAGE_ROOTS[language.code] + this.path(),
    })),
  );
}
