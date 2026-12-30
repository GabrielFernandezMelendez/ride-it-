import { Injectable } from '@angular/core';
import { AlmacenPartida } from '../../aplicacion/puertos/almacen-partida';
import { Progreso } from '../../dominio/progreso';

const CLAVE = 'rodabola:partida:v1';

@Injectable()
export class AlmacenLocal extends AlmacenPartida {
  override lee(): Partial<Progreso> | null {
    try { return JSON.parse(localStorage.getItem(CLAVE) ?? 'null'); } catch { return null; }
  }
  override guarda(p: Progreso) {
    try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch { /* navegación privada: se juega sin guardar */ }
  }
}
