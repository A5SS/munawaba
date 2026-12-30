import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./home/home-page').then((m) => m.HomePage) },
  { path: 'roster', loadComponent: () => import('./roster/roster-page').then((m) => m.RosterPage) },
  {
    path: 'my-schedule',
    loadComponent: () => import('./my-schedule/my-schedule-page').then((m) => m.MySchedulePage),
  },
  { path: '**', redirectTo: '' },
];
