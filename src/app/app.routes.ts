import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: $localize`:@@home.pageTitle:GF75: lighting control for the Aula F75 on Linux`,
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'changelog',
    title: $localize`:@@changelog.pageTitle:What’s new in GF75`,
    loadComponent: () => import('./pages/changelog/changelog').then((m) => m.Changelog),
  },
];
