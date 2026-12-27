import { Routes } from '@angular/router';
import { PageData } from './seo/page-metadata';

/** /404 é o arquivo que o servidor entrega nos erros; "**" cobre o endereço que o causou. */
const notFound = {
  title: 'Page not found · Página não encontrada',
  loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  data: { notFound: true } satisfies PageData,
};

export const routes: Routes = [
  {
    path: '',
    title: $localize`:@@home.pageTitle:GF75: lighting control for the Aula F75 on Linux`,
    data: {
      description: $localize`:@@home.description:Free app to control the RGB lighting of the Epomaker x Aula F75 keyboard on Linux: colors, effects, preview, system color sync and audio reaction.`,
    } satisfies PageData,
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'changelog',
    title: $localize`:@@changelog.pageTitle:What’s new in GF75`,
    data: {
      description: $localize`:@@changelog.description:The highlights and release date of each GF75 version, the Linux app that controls the lighting of the Aula F75 keyboard.`,
    } satisfies PageData,
    loadComponent: () => import('./pages/changelog/changelog').then((m) => m.Changelog),
  },
  { path: '404', ...notFound },
  { path: '**', ...notFound },
];
