import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DiaService } from '../../aplicacion/dia.service';
import { Cabecera } from '../moleculas/cabecera';
import { FilaTablaDia } from '../moleculas/fila-tabla';

@Component({
  selector: 'app-tabla', imports: [RouterLink, Cabecera, FilaTablaDia], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-cabecera titulo="Tabla del día" [detalle]="detalle()" volver="/dia" />
    <div class="filas">@if (dia.clasificacion(); as c) { @for (f of c.primeros; track f.id) {<app-fila-tabla [fila]="f" />} @if (c.cercanos.length) {<span class="salto" aria-hidden="true"><i></i><i></i><i></i></span> @for (f of c.cercanos; track f.id) {<app-fila-tabla [fila]="f" />} } } @else {<p>{{ dia.estado() === 'cargando' ? 'Cargando la tabla…' : 'Ahora no se puede cargar la tabla. Prueba otra vez dentro de un rato.' }}</p>}</div>
    <a class="boton" routerLink="/dia/jugar">{{ dia.miResultado() ? 'Mejorar mi tiempo' : 'Jugar' }}</a>`,
  styles: `:host { display: flex !important; flex-direction: column; gap: 18px; padding: calc(20px + env(safe-area-inset-top)) 20px calc(28px + env(safe-area-inset-bottom)); background: var(--noche); color: #fff; } .filas { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 7px; overflow-y: auto; scrollbar-width: none; } app-fila-tabla { flex: none; }
    .salto { display: flex; justify-content: center; gap: 8px; padding: 5px; } i { width: 7px; height: 7px; border-radius: 50%; background: #a9a3e6; } .boton { min-height: 66px; font-size: 25px; }`,
})
export class Tabla {
  protected readonly dia = inject(DiaService);
  protected readonly detalle = computed(() => { const n = this.dia.clasificacion()?.total; return this.dia.mapa().nombre + (n ? `, ${n.toLocaleString('es-ES')} ${n === 1 ? 'jugador' : 'jugadores'}` : ''); });
  constructor() { void this.dia.refresca(); }
}
