import { Ajustes, ajustesValidos } from './ajustes';
import { AspectoBola, aspectoValido } from './bola';
import { limpiaApodo } from './clasificacion';
import { TOTAL_NIVELES, VERSION_MAPAS } from './mundos';

/** `ms` es 0 cuando el nivel se completó con unos mapas anteriores. */
export interface Resultado { estrellas: number; ms: number; }
export interface Progreso { niveles: Record<number, Resultado>; dias: Record<string, Resultado>; bola: AspectoBola; apodo: string; ajustes: Ajustes; mapas: number; }

export function progresoValido(p: Partial<Progreso> | null, apodoNuevo: string): Progreso {
  const alDia = p?.mapas === VERSION_MAPAS, niveles = p?.niveles ?? {};
  return {
    mapas: VERSION_MAPAS, ajustes: ajustesValidos(p?.ajustes), dias: (alDia && p?.dias) || {},
    // Con mapas nuevos se conservan los niveles abiertos y sus estrellas, pero no los tiempos
    niveles: alDia ? niveles : Object.fromEntries(Object.entries(niveles).map(([n, r]) => [n, { ...r, ms: 0 }])),
    bola: aspectoValido(p?.bola), apodo: limpiaApodo(p?.apodo ?? '') || apodoNuevo,
  };
}
/** Se guardan por separado las mejores estrellas y el mejor tiempo. */
export const mejor = (a: Resultado | undefined, b: Resultado): Resultado => a ? { estrellas: Math.max(a.estrellas, b.estrellas), ms: a.ms ? Math.min(a.ms, b.ms) : b.ms } : b;

export const estrellasTotales = (p: Progreso) => Object.values(p.niveles).reduce((s, r) => s + r.estrellas, 0);
export const completados = (p: Progreso) => Object.keys(p.niveles).length;
/** Primer nivel sin completar, o el último si están todos. */
export function nivelActual(p: Progreso): number {
  for (let i = 1; i <= TOTAL_NIVELES; i++) if (!p.niveles[i]) return i;
  return TOTAL_NIVELES;
}
export const abierto = (p: Progreso, n: number) => n >= 1 && n <= TOTAL_NIVELES && n <= nivelActual(p);
