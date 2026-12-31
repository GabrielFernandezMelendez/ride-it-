import { ChangeDetectionStrategy, Component, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DiaService } from '../../aplicacion/dia.service';
import { MECANICAS } from '../../dominio/mecanicas';
import { MesaJuego } from '../organismos/mesa-juego';

@Component({
  selector: 'app-partida-dia', imports: [RouterLink, MesaJuego], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-mesa-juego [nivel]="mapa.nivel" [tema]="mapa.tema" titulo="Mapa del día" [lugar]="mapa.nombre" volver="/dia" [aviso]="aviso" [mejorMs]="dia.miResultado()?.ms" (terminada)="dia.termina(mapa.dia, $event)">
    <a class="boton" routerLink="/dia">Ver mi puesto</a><button type="button" class="boton claro" (click)="mesa().repite()">Intentar bajar el tiempo</button></app-mesa-juego>`,
})
export class PartidaDia {
  protected readonly dia = inject(DiaService);
  /** Se fija al entrar: si dan las doce a mitad de partida, el mapa no cambia. */
  protected readonly mapa = this.dia.mapa();
  protected readonly aviso = { titulo: 'Hoy toca', texto: MECANICAS.filter(m => this.mapa.mecanicas.includes(m.id)).map(m => m.nombre.toLowerCase()).join(', ') };
  protected readonly mesa = viewChild.required(MesaJuego);
}
