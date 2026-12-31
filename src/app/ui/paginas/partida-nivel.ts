import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProgresoService } from '../../aplicacion/progreso.service';
import { estreno } from '../../dominio/mecanicas';
import { mundoDe, MUNDOS, nivelDe, TOTAL_NIVELES } from '../../dominio/mundos';
import { Resultado } from '../../dominio/progreso';
import { MesaJuego } from '../organismos/mesa-juego';

@Component({
  selector: 'app-partida-nivel', imports: [RouterLink, MesaJuego], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-mesa-juego [nivel]="nivel()" [tema]="mundo().tema" [titulo]="'Nivel ' + numero()" [lugar]="mundo().nombre" volver="/niveles" [aviso]="aviso()" [mejorMs]="mejor()?.ms" (terminada)="progreso.completaNivel(numero(), $event)">
    @if (numero() < total) {<a class="boton" [routerLink]="['/nivel', numero() + 1]">Siguiente nivel</a>} @else {<a class="boton" routerLink="/dia">Ir al mapa del día</a>}
    <button type="button" class="boton claro" (click)="mesa().repite()">{{ (mejor()?.estrellas ?? 0) < 3 ? 'Repetir a por las estrellas' : 'Repetir nivel' }}</button></app-mesa-juego>`,
})
export class PartidaNivel {
  protected readonly progreso = inject(ProgresoService);
  readonly numero = input.required({ transform: numberAttribute });
  protected readonly total = TOTAL_NIVELES;
  protected readonly nivel = computed(() => nivelDe(this.numero()));
  protected readonly aviso = computed(() => { const m = estreno(this.numero()); return m && { titulo: m.nombre, texto: m.pista }; });
  protected readonly mundo = computed(() => MUNDOS[mundoDe(this.numero())]);
  protected readonly mejor = computed((): Resultado | undefined => this.progreso.progreso().niveles[this.numero()]);
  protected readonly mesa = viewChild.required(MesaJuego);
}
