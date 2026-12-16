import { Routes } from '@angular/router';
import { TabsPage } from './pages/tabs/tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      { path: 'ubicacion', loadComponent: () => import('./pages/ubicacion/ubicacion.page').then((m) => m.UbicacionPage) },
      { path: 'mapa', loadComponent: () => import('./pages/mapa/mapa.page').then((m) => m.MapaPage) },
      { path: 'rastreo', loadComponent: () => import('./pages/rastreo/rastreo.page').then((m) => m.RastreoPage) },
      { path: 'geocerca', loadComponent: () => import('./pages/geocerca/geocerca.page').then((m) => m.GeocercaPage) },
      { path: 'sensores', loadComponent: () => import('./pages/sensores/sensores.page').then((m) => m.SensoresPage) },
      { path: '', redirectTo: 'ubicacion', pathMatch: 'full' },
    ],
  },
];
