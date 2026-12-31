import { Casilla, Punto } from './nivel';

export type Mecanica = 'salto' | 'cae' | 'hielo' | 'cinta' | 'trampolin' | 'ascensor' | 'viento' | 'compas' | 'boton';
export interface Ficha { id: Mecanica; desde: number; nombre: string; pista: string; }

/** Cada mecánica se estrena en un nivel y desde ahí se combina con las anteriores. Nunca pasan más de 20 niveles sin una nueva. */
export const MECANICAS: readonly Ficha[] = [
  { id: 'salto', desde: 6, nombre: 'Saltos', pista: 'Coge carrerilla para cruzar el hueco' },
  { id: 'cae', desde: 16, nombre: 'Baldosas que se caen', pista: 'Pasa sin pararte encima' },
  { id: 'hielo', desde: 31, nombre: 'Hielo', pista: 'Resbala: frena antes de llegar al borde' },
  { id: 'cinta', desde: 41, nombre: 'Cintas', pista: 'Te empujan hacia donde apuntan las flechas' },
  { id: 'trampolin', desde: 51, nombre: 'Trampolines', pista: 'Llega rápido y sigue empujando en el aire' },
  { id: 'ascensor', desde: 61, nombre: 'Ascensores', pista: 'Espera abajo, sube encima y sal arriba' },
  { id: 'viento', desde: 71, nombre: 'Viento', pista: 'Sopla a ráfagas: empuja en contra' },
  { id: 'compas', desde: 81, nombre: 'Losas al compás', pista: 'Aparecen y desaparecen: espera el momento' },
  { id: 'boton', desde: 101, nombre: 'Botones', pista: 'Al pisarlo sale un puente. ¡Corre!' },
];
export const disponibles = (nivel: number) => MECANICAS.filter(m => m.desde <= nivel).map(m => m.id);
export const estreno = (nivel: number) => MECANICAS.find(m => m.desde === nivel);

/** Tiempos en segundos y fuerzas en casillas/s². */
export const AGUANTA = .55, VUELVE = 3, PUENTE = 4;
const CICLO_ASCENSOR = 4.4, CICLO_LOSA = 3.6, LOSA_PUESTA = .62, CICLO_VIENTO = 2.8, F_CINTA = 3.2, F_VIENTO = 3;
const suave = (a: number) => { const c = Math.max(0, Math.min(1, a)); return c * c * (3 - 2 * c); };
const ciclo = (t: number, dura: number, fase = 0) => (t / dura + fase) % 1;

/** De 0 (abajo) a 1 (arriba), con una pausa en cada extremo. */
export function subida(c: Casilla, t: number): number { const p = ciclo(t, CICLO_ASCENSOR, c.fase); return p < .8 ? suave((p - .3) / .2) : 1 - suave((p - .8) / .2); }
export const losaPuesta = (c: Casilla, t: number) => ciclo(t, CICLO_LOSA, c.fase) < LOSA_PUESTA;
/** Parte del ciclo que lleva puesta la losa: 0 al aparecer, 1 al irse. */
export const losaGastada = (c: Casilla, t: number) => ciclo(t, CICLO_LOSA, c.fase) / LOSA_PUESTA;
/** Racha de viento, de 0 a 1. */
export function racha(c: Casilla, t: number): number { const p = ciclo(t, CICLO_VIENTO, c.fase); return suave(p / .12) * (1 - suave((p - .45) / .12)); }
/** Empujón que da una casilla a la bola que la pisa. */
export function empujon(c: Casilla, t: number): Punto {
  if (!c.d) return [0, 0];
  const f = c.k === 'f' ? F_CINTA : c.k === 'v' ? F_VIENTO * racha(c, t) : 0;
  return [c.d[0] * f, c.d[1] * f];
}
