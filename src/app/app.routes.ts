import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router, Routes } from '@angular/router';
import { ProgresoService } from './aplicacion/progreso.service';
import { abierto } from './dominio/progreso';
import { Inicio } from './ui/paginas/inicio';

const nivelAbierto = (r: ActivatedRouteSnapshot) => abierto(inject(ProgresoService).progreso(), Number(r.params['numero'])) || inject(Router).parseUrl('/niveles');

export const rutas: Routes = [
  { path: '', component: Inicio, title: 'Ride It' },
  { path: 'niveles', loadComponent: () => import('./ui/paginas/niveles').then(m => m.Niveles), title: 'Niveles · Ride It' },
  { path: 'nivel/:numero', canActivate: [nivelAbierto], runGuardsAndResolvers: 'paramsChange', loadComponent: () => import('./ui/paginas/partida-nivel').then(m => m.PartidaNivel), title: 'Partida · Ride It' },
  { path: 'dia', loadComponent: () => import('./ui/paginas/dia').then(m => m.Dia), title: 'Mapa del día · Ride It' },
  { path: 'dia/jugar', loadComponent: () => import('./ui/paginas/partida-dia').then(m => m.PartidaDia), title: 'Mapa del día · Ride It' },
  { path: 'dia/tabla', loadComponent: () => import('./ui/paginas/tabla').then(m => m.Tabla), title: 'Tabla del día · Ride It' },
  { path: 'mi-bola', loadComponent: () => import('./ui/paginas/mi-bola').then(m => m.MiBola), title: 'Mi bola · Ride It' },
  { path: 'sonido', loadComponent: () => import('./ui/paginas/sonido').then(m => m.Sonido), title: 'Sonido · Ride It' },
  { path: '**', redirectTo: '' },
];
