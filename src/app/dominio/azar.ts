/** Generador pseudoaleatorio con semilla (mulberry32): la misma semilla da siempre el mismo mapa en todos los dispositivos. */
export type Azar = () => number;

export function azarDe(semilla: number): Azar {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function semillaDe(texto: string): number {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

export const entero = (r: Azar, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
export const elige = <T>(r: Azar, lista: readonly T[]): T => lista[Math.floor(r() * lista.length)];
