import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import {
  TitleStrategy,
  provideRouter,
  withEnabledBlockingInitialNavigation,
} from '@angular/router';
import { routes } from './app.routes';
import { PageMetadata } from './seo/page-metadata';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Espera a rota carregar antes de assumir a página pré-renderizada; sem isso, ela pisca.
    provideRouter(routes, withEnabledBlockingInitialNavigation()),
    provideClientHydration(),
    { provide: TitleStrategy, useClass: PageMetadata },
  ],
};
