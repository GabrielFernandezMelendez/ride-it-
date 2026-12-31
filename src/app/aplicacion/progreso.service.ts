import { computed, inject, Injectable, signal } from '@angular/core';
import { Ajustes } from '../dominio/ajustes';
import { AspectoBola } from '../dominio/bola';
import { limpiaApodo } from '../dominio/clasificacion';
import { completados, estrellasTotales, mejor, nivelActual, progresoValido, Resultado } from '../dominio/progreso';
import { AlmacenPartida } from './puertos/almacen-partida';

@Injectable({ providedIn: 'root' })
export class ProgresoService {
  private readonly almacen = inject(AlmacenPartida);
  private readonly estado = signal(progresoValido(this.almacen.lee(), 'Bola ' + (1000 + Math.floor(Math.random() * 9000))));

  readonly progreso = this.estado.asReadonly();
  readonly bola = computed(() => this.estado().bola);
  readonly apodo = computed(() => this.estado().apodo);
  readonly ajustes = computed(() => this.estado().ajustes);
  readonly estrellas = computed(() => estrellasTotales(this.estado()));
  readonly completados = computed(() => completados(this.estado()));
  readonly nivelActual = computed(() => nivelActual(this.estado()));

  constructor() { this.almacen.guarda(this.estado()); }

  completaNivel(n: number, r: Resultado) { this.cambia({ niveles: { ...this.estado().niveles, [n]: mejor(this.estado().niveles[n], r) } }); }
  /** Solo se guarda el día en curso: los anteriores ya no se pueden jugar. */
  completaDia(dia: string, r: Resultado) { this.cambia({ dias: { [dia]: mejor(this.estado().dias[dia], r) } }); }
  pinta(bola: Partial<AspectoBola>) { this.cambia({ bola: { ...this.estado().bola, ...bola } }); }
  ajusta(a: Partial<Ajustes>) { this.cambia({ ajustes: { ...this.estado().ajustes, ...a } }); }
  renombra(texto: string) { const apodo = limpiaApodo(texto); if (apodo) this.cambia({ apodo }); }

  private cambia(c: Partial<ReturnType<typeof this.estado>>) {
    this.estado.update(p => ({ ...p, ...c }));
    this.almacen.guarda(this.estado());
  }
}
