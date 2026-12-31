import { computed, effect, inject, Injectable } from '@angular/core';
import { Cancion } from '../dominio/ajustes';
import { Suceso } from '../dominio/simulacion';
import { ProgresoService } from './progreso.service';
import { Altavoz } from './puertos/altavoz';

@Injectable({ providedIn: 'root' })
export class SonidoService {
  private readonly altavoz = inject(Altavoz);
  private readonly progreso = inject(ProgresoService);
  readonly encendido = computed(() => this.progreso.ajustes().sonido);
  readonly cancion = computed(() => this.progreso.ajustes().cancion);

  constructor() { effect(() => this.altavoz.musica(this.encendido() ? this.cancion() : null)); }

  alterna() { this.progreso.ajusta({ sonido: !this.encendido() }); }
  /** Elegir una canción también enciende el sonido. */
  elige(cancion: Cancion | null) { this.progreso.ajusta({ cancion, sonido: true }); }
  efecto(s: Suceso) { if (this.encendido()) this.altavoz.efecto(s); }
}
