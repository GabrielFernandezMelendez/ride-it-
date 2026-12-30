/** g hierba, p camino, w agua, b puente. N y W son rampas: suben hacia -y y hacia -x. */
export type Suelo = 'g' | 'p' | 'w' | 'b' | 'N' | 'W';
export type TipoCosa = 'arbol' | 'pino' | 'seta' | 'roca' | 'casa' | 'molino' | 'faro' | 'meta' | 'estrella';
export type NombreTema = 'pradera' | 'otono' | 'nieve' | 'costa' | 'cerezos' | 'noche';

export interface Casilla { h: number; k: Suelo; }
export interface Cosa { tipo: TipoCosa; x: number; y: number; escala?: number; cogida?: boolean; }
export type Punto = readonly [number, number];

/** Todo lo que hace falta para dibujar un terreno. */
export interface Terreno {
  celdas: readonly Punto[];
  cosas: readonly Cosa[];
  casilla(x: number, y: number): Casilla | null;
  tema(x: number, y: number): NombreTema;
}

export interface Nivel extends Terreno {
  inicio: Punto;
  meta: Cosa;
  /** Recorrido válido de la salida a la meta. */
  ruta: readonly Punto[];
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

export function creaNivel(casillas: Map<string, Casilla>, cosas: Cosa[], ruta: Punto[], tema: NombreTema): Nivel {
  const celdas = [...casillas.keys()].map(c => c.split(',').map(Number) as unknown as Punto).sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  return { celdas, cosas, ruta, inicio: ruta[0], meta: cosas.find(c => c.tipo === 'meta')!, casilla: (x, y) => casillas.get(x + ',' + y) ?? null, tema: () => tema };
}
