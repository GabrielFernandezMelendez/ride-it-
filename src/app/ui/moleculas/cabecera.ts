import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icono } from '../atomos/icono';

@Component({
  selector: 'app-cabecera', imports: [RouterLink, Icono], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<a class="redondo" [routerLink]="volver()" [attr.aria-label]="'Volver'"><app-icono nombre="atras" /></a>
    <div><h1>{{ titulo() }}</h1>@if (detalle()) {<p>{{ detalle() }}</p>}</div><ng-content />`,
  styles: `:host { display: flex; align-items: center; gap: 14px; } div { flex: 1; min-width: 0; } h1 { font-size: 27px; } p { font-size: 15px; opacity: .88; }`,
})
export class Cabecera {
  readonly titulo = input.required<string>();
  readonly detalle = input('');
  readonly volver = input('/');
}
