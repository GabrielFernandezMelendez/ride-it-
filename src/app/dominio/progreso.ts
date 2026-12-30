import { AspectoBola, aspectoValido } from './bola';
import { limpiaApodo } from './clasificacion';
import { TOTAL_NIVELES } from './mundos';

export interface Resultado { estrellas: number; ms: number; }
export interface Progreso { niveles: Record<number, Resultado>; dias: Record<string, Resultado>; bola: AspectoBola; apodo: string; }

export function progresoValido(p: Partial<Progreso> | null, apodoNuevo: string): Progreso {
  return { niveles: p?.niveles ?? {}, dias: p?.dias ?? {}, bola: aspectoValido(p?.bola), apodo: limpiaApodo(p?.apodo ?? '') || apodoNuevo };
}
/** Se guardan por separado las mejores estrellas y el mejor tiempo. */
export const mejor = (a: Resultado | undefined, b: Resultado): Resultado => a ? { estrellas: Math.max(a.estrellas, b.estrellas), ms: Math.min(a.ms, b.ms) } : b;

export const estrellasTotales = (p: Progreso) => Object.values(p.niveles).reduce((s, r) => s + r.estrellas, 0);
export const completados = (p: Progreso) => Object.keys(p.niveles).length;
/** Primer nivel sin completar, o el último si están todos. */
export function nivelActual(p: Progreso): number {
  for (let i = 1; i <= TOTAL_NIVELES; i++) if (!p.niveles[i]) return i;
  return TOTAL_NIVELES;
}
export const abierto = (p: Progreso, n: number) => n >= 1 && n <= TOTAL_NIVELES && n <= nivelActual(p);
