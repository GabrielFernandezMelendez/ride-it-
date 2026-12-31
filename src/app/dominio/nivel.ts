/**
 * g hierba, p camino, w agua, b puente. N y W son rampas: suben hacia -y y hacia -x.
 * s punto de control, c baldosa que se cae, i hielo, f cinta, t trampolín, e ascensor,
 * v viento, x losa al compás, u botón, y puente que saca el botón.
 */
export type Suelo = 'g' | 'p' | 'w' | 'b' | 'N' | 'W' | 's' | 'c' | 'i' | 'f' | 't' | 'e' | 'v' | 'x' | 'u' | 'y';
export type TipoCosa = 'arbol' | 'pino' | 'seta' | 'roca' | 'casa' | 'molino' | 'faro' | 'meta' | 'estrella';
export type NombreTema = 'pradera' | 'otono' | 'costa' | 'nieve' | 'cerezos' | 'noche' | 'selva' | 'nubes' | 'farolillos' | 'volcan' | 'relojes' | 'aurora';

/** `d` es hacia dónde empujan la cinta y el viento; `fase` (0 a 1) desplaza el ciclo de lo que se mueve. */
export interface Casilla { h: number; k: Suelo; d?: Punto; fase?: number; }
export interface Cosa { tipo: TipoCosa; x: number; y: number; escala?: number; cogida?: boolean; }
export type Punto = readonly [number, number];

/** Todo lo que hace falta para dibujar un terreno. */
export interface Terreno {
  celdas: readonly Punto[];
  cosas: readonly Cosa[];
  casilla(x: number, y: number): Casilla | null;
  tema(x: number, y: number): NombreTema;
  /** Casilla tal como se diseñó, aunque ahora mismo no esté. Solo durante la partida. */
  fija?(x: number, y: number): Casilla | null;
  /** De 0 a 1: cuánto tiembla, sopla o está activada una casilla. Solo durante la partida. */
  viva?(x: number, y: number): number;
}

export interface Nivel extends Terreno {
  inicio: Punto;
  meta: Cosa;
  /** Recorrido válido de la salida a la meta. */
  ruta: readonly Punto[];
  /** Tiempo que hay que bajar para ganar la tercera estrella. */
  objetivoMs: number;
}

export const VACIO = -99;
export const esRampa = (k: Suelo) => k === 'N' || k === 'W';
export const esSolido = (t: TipoCosa) => t !== 'meta' && t !== 'estrella' && t !== 'seta';

/** Alturas de las esquinas (x,y), (x+1,y), (x+1,y+1) y (x,y+1). */
export function esquinas({ h, k }: Casilla): [number, number, number, number] {
  if (k === 'N') return [h + 1, h + 1, h, h];
  if (k === 'W') return [h + 1, h, h, h + 1];
  if (k === 'w') return [h - .22, h - .22, h - .22, h - .22];
  return [h, h, h, h];
}

export function altura(t: Terreno, x: number, y: number): number {
  const cx = Math.floor(x), cy = Math.floor(y), c = t.casilla(cx, cy);
  if (!c) return VACIO;
  const e = esquinas(c), fx = x - cx, fy = y - cy;
  return (e[0] * (1 - fx) + e[1] * fx) * (1 - fy) + (e[3] * (1 - fx) + e[2] * fx) * fy;
}

export function creaNivel(casillas: Map<string, Casilla>, cosas: Cosa[], ruta: Punto[], tema: NombreTema, objetivoMs = 0): Nivel {
  const celdas = [...casillas.keys()].map(c => c.split(',').map(Number) as unknown as Punto).sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  return { celdas, cosas, ruta, objetivoMs, inicio: ruta[0], meta: cosas.find(c => c.tipo === 'meta')!, casilla: (x, y) => casillas.get(x + ',' + y) ?? null, tema: () => tema };
}
