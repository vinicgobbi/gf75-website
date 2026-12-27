import { InjectionToken, LOCALE_ID, inject } from '@angular/core';

/** Um texto nos dois idiomas do site, como vem dos dados do GF75. */
export interface Localized<T = string> {
  en: T;
  'pt-BR': T;
}

export type Language = keyof Localized;

/** O idioma desta versão do site. No desenvolvimento, o LOCALE_ID é "en-US". */
export const LANGUAGE = new InjectionToken<Language>('LANGUAGE', {
  providedIn: 'root',
  factory: () => (inject(LOCALE_ID).startsWith('pt') ? 'pt-BR' : 'en'),
});
