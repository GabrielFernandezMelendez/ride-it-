import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DiaService } from '../../aplicacion/dia.service';
import { ProgresoService } from '../../aplicacion/progreso.service';
import { enTexto, fechaLarga, tiempo } from '../../dominio/dia';
import { Cabecera } from '../moleculas/cabecera';
import { LienzoEscena } from '../organismos/lienzo-escena';
import { RepartoTiempos } from '../organismos/reparto-tiempos';

@Component({
  selector: 'app-dia', imports: [RouterLink, Cabecera, LienzoEscena, RepartoTiempos], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-cabecera titulo="Mapa del día" [detalle]="fecha()" /><app-lienzo-escena [nivel]="dia.mapa().nivel" />
    <section><div class="linea"><div><h2>{{ titular() }}</h2><p>{{ detalle() }}</p></div>@if (dia.clasificacion()?.total) {<a class="tabla rotulo" routerLink="/dia/tabla">Ver tabla</a>}</div>
      @if (dia.clasificacion(); as c) { @if (c.reparto; as r) {<app-reparto [reparto]="r" [miMs]="dia.miResultado()?.ms ?? null" [puesto]="c.puesto" [total]="c.total" [aspecto]="progreso.bola()" />} }
      @if (dia.estado() === 'sin-conexion') {<button type="button" class="boton claro otra" (click)="dia.refresca(true)">Volver a intentarlo</button>}
      <a class="boton" routerLink="/dia/jugar">{{ dia.miResultado() ? 'Mejorar mi tiempo' : 'Jugar' }}</a></section>`,
  styles: `:host { display: flex !important; flex-direction: column; background: radial-gradient(circle at 50% 32%, #3f3a70 0 min(48vw, 230px), #34305e calc(min(48vw, 230px) + 1px)); color: #fff; } app-cabecera { padding: calc(20px + env(safe-area-inset-top)) 20px 0; } app-lienzo-escena { flex: 1; }
    section { display: flex; flex-direction: column; gap: 10px; padding: 20px 24px calc(28px + env(safe-area-inset-bottom)); border-radius: 36px 36px 0 0; background: #fff; color: var(--tinta); } .linea { display: flex; justify-content: space-between; gap: 12px; } h2 { font-size: 29px; } p { font-size: 15px; }
    .tabla { display: flex; align-items: center; flex: none; height: 46px; padding: 4px 18px 0; border-radius: 23px; background: #e8e6ff; font-size: 17px; } .boton { min-height: 66px; margin-top: 4px; font-size: 25px; } .otra { min-height: 50px; background: #e8e6ff; font-size: 18px; }`,
})
export class Dia {
  protected readonly dia = inject(DiaService);
  protected readonly progreso = inject(ProgresoService);
  protected readonly fecha = computed(() => `${this.dia.mapa().nombre}, cambia en ${enTexto(this.dia.quedan())}`);
  protected readonly titular = computed(() => { const p = this.dia.clasificacion()?.puesto, r = this.dia.miResultado(); return p ? `Vas el ${p.toLocaleString('es-ES')}` : r ? tiempo(r.ms) : fechaLarga(this.dia.dia()); });
  protected readonly detalle = computed(() => {
    const c = this.dia.clasificacion(), r = this.dia.miResultado(), jugadores = c && `${c.total.toLocaleString('es-ES')} ${c.total === 1 ? 'jugador' : 'jugadores'}`;
    if (this.dia.estado() === 'sin-conexion') return r ? 'Tu mejor tiempo de hoy. Ahora no se puede cargar la tabla de jugadores.' : 'Ahora no se puede cargar la tabla de jugadores.';
    if (!c) return 'Cargando la tabla de jugadores…';
    return r ? `de ${jugadores}, con ${tiempo(r.ms)}` : c.total ? `Hoy ${c.total === 1 ? 'ha' : 'han'} jugado ${jugadores}` : 'Nadie lo ha terminado todavía. ¡Sé el primero!';
  });
  constructor() { void this.dia.refresca(); }
}
