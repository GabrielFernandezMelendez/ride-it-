import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router, Routes } from '@angular/router';
import { ProgresoService } from './aplicacion/progreso.service';
import { abierto } from './dominio/progreso';
import { Inicio } from './ui/paginas/inicio';

const nivelAbierto = (r: ActivatedRouteSnapshot) => abierto(inject(ProgresoService).progreso(), Number(r.params['numero'])) || inject(Router).parseUrl('/niveles');

export const rutas: Routes = [
  { path: '', component: Inicio, title: 'Rodabola' },
  { path: 'niveles', loadComponent: () => import('./ui/paginas/niveles').then(m => m.Niveles), title: 'Niveles · Rodabola' },
  { path: 'nivel/:numero', canActivate: [nivelAbierto], runGuardsAndResolvers: 'paramsChange', loadComponent: () => import('./ui/paginas/partida-nivel').then(m => m.PartidaNivel), title: 'Partida · Rodabola' },
  { path: 'dia', loadComponent: () => import('./ui/paginas/dia').then(m => m.Dia), title: 'Mapa del día · Rodabola' },
  { path: 'dia/jugar', loadComponent: () => import('./ui/paginas/partida-dia').then(m => m.PartidaDia), title: 'Mapa del día · Rodabola' },
  { path: 'dia/tabla', loadComponent: () => import('./ui/paginas/tabla').then(m => m.Tabla), title: 'Tabla del día · Rodabola' },
  { path: 'mi-bola', loadComponent: () => import('./ui/paginas/mi-bola').then(m => m.MiBola), title: 'Mi bola · Rodabola' },
  { path: '**', redirectTo: '' },
];
