import { computed, inject, Injectable, signal } from '@angular/core';
import { Clasificacion } from '../dominio/clasificacion';
import { diaDe, minutosHastaElCambio } from '../dominio/dia';
import { mapaDelDia } from '../dominio/mundos';
import { Resultado } from '../dominio/progreso';
import { ProgresoService } from './progreso.service';
import { MiMarca, TablaDelDia } from './puertos/tabla-del-dia';

export type EstadoTabla = 'cargando' | 'lista' | 'sin-conexion';
const FRESCA = 60_000;

@Injectable({ providedIn: 'root' })
export class DiaService {
  private readonly tabla = inject(TablaDelDia);
  private readonly progreso = inject(ProgresoService);
  private readonly ahora = signal(new Date());
  private consultada = { clave: '', cuando: 0 };
  private publicada = '';
  private turno = 0;

  readonly dia = computed(() => diaDe(this.ahora()));
  readonly quedan = computed(() => minutosHastaElCambio(this.ahora()));
  readonly mapa = computed(() => mapaDelDia(this.dia()));
  readonly miResultado = computed<Resultado | null>(() => this.progreso.progreso().dias[this.dia()] ?? null);
  readonly estado = signal<EstadoTabla>('cargando');
  readonly clasificacion = signal<Clasificacion | null>(null);

  constructor() { setInterval(() => this.ahora.set(new Date()), 20_000); }

  /** Una partida empezada antes de medianoche ya no cuenta para la tabla de hoy. */
  termina(dia: string, r: Resultado) { if (dia === diaDe(new Date())) this.progreso.completaDia(dia, r); }

  /** Sube mi marca si ha cambiado y trae la tabla. Se reutiliza durante un minuto para no gastar lecturas. */
  async refresca(forzar = false): Promise<void> {
    this.ahora.set(new Date());
    const dia = this.dia(), r = this.miResultado(), mia: MiMarca | null = r && { ms: r.ms, apodo: this.progreso.apodo(), bola: this.progreso.bola() };
    const clave = dia + JSON.stringify(mia);
    if (!forzar && this.estado() === 'lista' && this.consultada.clave === clave && Date.now() - this.consultada.cuando < FRESCA) return;
    const turno = ++this.turno;
    if (this.consultada.clave !== clave || this.estado() !== 'lista') this.estado.set('cargando');
    try {
      if (mia && this.publicada !== clave) { await this.tabla.publica(dia, mia); this.publicada = clave; }
      const c = await this.tabla.consulta(dia, mia);
      if (turno !== this.turno) return;
      this.clasificacion.set(c); this.consultada = { clave, cuando: Date.now() }; this.estado.set('lista');
    } catch (e) {
      console.warn('Tabla del día no disponible', e);
      if (turno === this.turno) { this.clasificacion.set(null); this.estado.set('sin-conexion'); }
    }
  }
}
