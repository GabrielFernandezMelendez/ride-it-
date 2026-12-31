import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProgresoService } from '../../aplicacion/progreso.service';
import { tiempo } from '../../dominio/dia';
import { estreno } from '../../dominio/mecanicas';
import { mundoDe, MUNDOS, POR_MUNDO } from '../../dominio/mundos';
import { abierto } from '../../dominio/progreso';
import { Estrella } from '../atomos/estrella';
import { Cabecera } from '../moleculas/cabecera';
import { MapaNiveles } from '../organismos/mapa-niveles';

@Component({
  selector: 'app-niveles', imports: [RouterLink, Estrella, Cabecera, MapaNiveles], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-mapa-niveles [resultados]="progreso.progreso().niveles" [actual]="progreso.nivelActual()" [aspecto]="progreso.bola()" [(elegido)]="elegido" (pasa)="alaVista.set($event)" />
    <app-cabecera class="arriba" [titulo]="mundo().nombre" [detalle]="mundo().detalle"><span class="total"><app-estrella />{{ progreso.estrellas() }}</span></app-cabecera>
    <section class="abajo"><div><h2>Nivel {{ elegido() }}</h2><p>{{ texto() }}</p></div>@if (sePuede()) {<a class="boton" [routerLink]="['/nivel', elegido()]">{{ hecho() ? 'Repetir' : 'Jugar' }}</a>}</section>`,
  styles: `app-cabecera { padding: 8px 18px 8px 8px; border-radius: 34px; background: #fff; --t: 20px; } app-cabecera ::ng-deep h1 { font-size: 20px; } app-cabecera ::ng-deep .redondo { background: #ffe5a3; } app-cabecera ::ng-deep p { font-size: 14px; } .total { display: flex; align-items: center; gap: 5px; font-size: 18px; font-weight: 800; }
    section { display: flex; align-items: center; gap: 14px; min-height: 96px; padding: 14px 16px 18px 22px; border-radius: 32px; background: #fff; } section div { flex: 1; } h2 { font-size: 25px; } section p { font-size: 15px; } .boton { min-height: 56px; }`,
})
export class Niveles {
  protected readonly progreso = inject(ProgresoService);
  protected readonly elegido = linkedSignal(() => this.progreso.nivelActual());
  protected readonly alaVista = signal(this.progreso.nivelActual());
  protected readonly mundo = computed(() => { const m = mundoDe(this.alaVista()); return { nombre: MUNDOS[m].nombre, detalle: `Mundo ${m + 1}, niveles ${m * POR_MUNDO + 1} a ${(m + 1) * POR_MUNDO}` }; });
  protected readonly hecho = computed(() => this.progreso.progreso().niveles[this.elegido()]);
  protected readonly sePuede = computed(() => abierto(this.progreso.progreso(), this.elegido()));
  protected readonly texto = computed(() => { const h = this.hecho(); const m = estreno(this.elegido()); return h?.ms ? 'Tu mejor tiempo: ' + tiempo(h.ms) : h ? 'Mapa nuevo: aún sin tiempo' : m ? 'Novedad: ' + m.nombre.toLowerCase() : this.sePuede() ? 'Aún sin completar' : `Completa el ${this.elegido() - 1} para abrirlo`; });
}
