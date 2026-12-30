import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AspectoBola } from '../../dominio/bola';
import { porDelanteDe, Reparto, TRAMOS } from '../../dominio/clasificacion';
import { tiempo } from '../../dominio/dia';

const ANCHO = 342, SUELO = 96, COLUMNA = ANCHO / TRAMOS, FILAS = 9, D = 8.4;

/** Todos los jugadores del día como bolitas amontonadas por tiempo, con la mía señalada. */
@Component({
  selector: 'app-reparto', changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg role="img" [attr.aria-label]="voz()" viewBox="0 0 342 126" width="100%">
    <path [attr.d]="bolitas()" fill="#a9a3e6" /><path d="M1 102h340" stroke="#3b2340" stroke-width="2.5" stroke-linecap="round" />
    @if (yo(); as y) {<path [attr.d]="'M' + y.x + ' ' + y.y + 'V30'" [attr.stroke]="'#3b2340'" stroke-width="2.5" /><circle [attr.cx]="y.x" [attr.cy]="y.y" r="7.5" [attr.fill]="aspecto().color" stroke="#fff" stroke-width="2" />
      <rect [attr.x]="y.rotulo - 22" y="2" width="44" height="28" rx="14" fill="#3b2340" /><text [attr.x]="y.rotulo" y="21.500" text-anchor="middle" fill="#fff" font-size="16">Tú</text>}
    <text x="0" y="121">{{ inicio() }}</text><text x="342" y="121" text-anchor="end">{{ fin() }} o más</text></svg>
    <p>{{ leyenda() }}</p>`,
  styles: ':host { display: block; } svg { display: block; overflow: visible; } text { font: 800 14px "Nunito Variable", sans-serif; } p { text-align: center; font-size: 14px; }',
})
export class RepartoTiempos {
  readonly reparto = input.required<Reparto>();
  readonly miMs = input<number | null>(null);
  readonly puesto = input<number | null>(null);
  readonly total = input.required<number>();
  readonly aspecto = input.required<AspectoBola>();

  private readonly miTramo = computed(() => { const m = this.miMs(), r = this.reparto(); return m === null ? -1 : Math.min(TRAMOS - 1, Math.max(0, Math.floor((m - r.desde) / r.ancho))); });
  /** Jugadores por bolita, para que la columna más alta quepa. */
  private readonly cada = computed(() => Math.max(1, Math.ceil(Math.max(...this.reparto().tramos) / (FILAS * 2))));
  private punto(i: number, k: number) { return { x: COLUMNA * (i + .5) + (k % 2 ? 1 : -1) * D / 2, y: SUELO - Math.floor(k / 2) * D }; }
  private readonly alturas = computed(() => this.reparto().tramos.map(n => Math.ceil(n / this.cada())));
  protected readonly yo = computed(() => { const i = this.miTramo(); if (i < 0) return null; const p = this.punto(i, Math.max(0, this.alturas()[i] - 1)); return { ...p, rotulo: Math.min(ANCHO - 23, Math.max(23, p.x)) }; });
  protected readonly bolitas = computed(() => this.alturas().map((n, i) => Array.from({ length: i === this.miTramo() ? n - 1 : n }, (_, k) => { const p = this.punto(i, k); return `M${(p.x - 3.7).toFixed(1)} ${p.y.toFixed(1)}a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0-7.4 0`; }).join('')).join(''));
  protected readonly inicio = computed(() => tiempo(this.reparto().desde).slice(0, -2));
  protected readonly fin = computed(() => tiempo(this.reparto().desde + this.reparto().ancho * (TRAMOS - 1)).slice(0, -2));
  protected readonly leyenda = computed(() => this.cada() === 1 ? 'Cada bolita es un jugador' : `Cada bolita son ${this.cada()} jugadores`);
  protected readonly voz = computed(() => 'Reparto de los tiempos de hoy.' + (this.puesto() ? ` Vas por delante del ${porDelanteDe(this.puesto()!, this.total())} %.` : ''));
}
