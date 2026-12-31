import { Cancion } from '../../dominio/ajustes';

export type Instrumento = 'piano' | 'colchon' | 'solista' | 'arpegio' | 'bajo' | 'campana';
/** Compás, pulso dentro del compás, nota MIDI, pulsos que dura y fuerza de 0 a 1. */
export type Nota = readonly [compas: number, pulso: number, nota: number, dura: number, fuerza: number];
export interface Seccion { compases: number; voces: Partial<Record<Instrumento, Nota[]>>; }
export interface Partitura { bpm: number; pulsos: number; /** Segundos de reverberación. */ sala: number; volumen: number; secciones: Seccion[]; }

/** Una melodía por compases: cada grupo es [pulso, nota, dura]. */
const melodia = (compases: number[][][], fuerza: number, sube = 0): Nota[] => compases.flatMap((c, i) => c.map(([p, n, d]): Nota => [i, p, n + sube, d, fuerza]));

// Musgo: acordes abiertos de piano y frases cortas con silencios largos
const SOL = [[43, 50, 59, 62], [42, 50, 57, 62], [40, 47, 55, 62], [36, 48, 52, 59], [35, 50, 55, 62], [36, 52, 55, 62], [45, 52, 55, 60], [38, 50, 55, 57]];
const MI = [[40, 47, 55, 59], [47, 54, 57, 62], [36, 48, 55, 64], [43, 50, 59, 62], [45, 52, 60, 64], [40, 52, 55, 59], [36, 52, 55, 62], [38, 50, 57, 64]];
const manoIzquierda = (acordes: number[][]): Nota[] => acordes.flatMap(([a, b, c, d], i): Nota[] => [[i, 0, a, 4, .5], [i, .5, b, 3.5, .32], [i, 1.5, c, 2.5, .3], ...(i % 2 ? [] : [[i, 2.5, d, 1.5, .26] as Nota])]);
const colchon = (acordes: number[][], cada = 1, dura = 4): Nota[] => acordes.flatMap((a, i) => i % cada ? [] : a.slice(1).map((n): Nota => [i, 0, n, dura * cada + 1, .5]));
const frase = [[[0, 74, 2], [2, 71, 2]], [[1, 69, 3]], [[0, 67, 2], [2.5, 71, 1.5]], [[1, 76, 3]], [[0, 74, 1], [1, 71, 1], [2, 67, 2]], [[2, 74, 2]], [[0, 72, 1.5], [1.5, 71, 1.5], [3, 67, 1]], [[1, 69, 3]]];
const respuesta = [[[0, 74, 2], [2.5, 78, 1.5]], [], [[0, 79, 2], [2, 74, 2]], [[1.5, 71, 2.5]], [], [[0, 76, 1], [1, 74, 1], [2, 71, 2]], [[2, 72, 2]], [[0, 74, 1.5], [1.5, 69, 2.5]]];
const lejos = [[[0, 79, 3]], [[0, 78, 2], [2, 74, 2]], [[0, 76, 4]], [[1, 74, 1], [2, 71, 2]], [[0, 72, 1.5], [1.5, 76, 2.5]], [[1, 79, 3]], [[0, 74, 2], [2, 76, 2]], [[0, 69, 4]]];

// Invernadero: vals con solista que se desliza, bajo redondo y arpegios
const F = [53, 57, 60, 64], A7 = [57, 61, 64, 67], Dm = [50, 57, 60, 65], Bb = [46, 58, 62, 65], Gm = [43, 58, 62, 65], Bbm = [46, 58, 61, 67], D7 = [50, 57, 60, 66], C7 = [48, 58, 64, 67], Am = [45, 57, 60, 64], F7 = [53, 57, 60, 63], Bd = [47, 59, 62, 68], C = [48, 60, 64, 67];
const RIEGO = [F, F, A7, A7, Dm, Dm, Bb, Bb, Gm, Bbm, F, D7, Gm, C7, F, C7], LUZ = [Bb, C, Am, Dm, Gm, C7, F, F7, Bb, Bd, F, D7, Gm, C7, F, F];
const compasDeBajo = (acordes: number[][]): Nota[] => acordes.flatMap(([a], i): Nota[] => { const n = a > 50 ? a - 12 : a; return [[i, 0, n, 1.8, .7], [i, 2, n + 7, .8, .35]]; });
const arpegios = (acordes: number[][], fuerza: number): Nota[] => acordes.flatMap(([, a, b, c], i) => [a, b, c, a + 12, c, b].map((n, k): Nota => [i, k / 2, n + (n < 60 ? 12 : 0), .5, k ? fuerza * .8 : fuerza]));
const brote = [[[0, 72, 2], [2, 69, 1]], [[0, 76, 2], [2, 74, 1]], [[0, 73, 3]], [[0, 76, 1], [1, 73, 1], [2, 69, 1]], [[0, 74, 2], [2, 77, 1]], [[0, 81, 3]], [[0, 79, 1.5], [1.5, 77, .5], [2, 74, 1]], [[0, 70, 3]], [[0, 70, 1], [1, 74, 1], [2, 79, 1]], [[0, 77, 2], [2, 73, 1]], [[0, 72, 2], [2, 69, 1]], [[0, 66, 1], [1, 69, 1], [2, 72, 1]], [[0, 70, 2], [2, 74, 1]], [[0, 76, 1], [1, 74, 1], [2, 70, 1]], [[0, 69, 3]], []];
const hojas = [[[0, 81, 3]], [[0, 79, 3]], [[0, 76, 2], [2, 77, 1]], [[0, 74, 3]], [[0, 70, 1], [1, 74, 1], [2, 77, 1]], [[0, 76, 3]], [[0, 72, 3]], [[0, 75, 3]], [[0, 74, 2], [2, 77, 1]], [[0, 80, 3]], [[0, 81, 2], [2, 79, 1]], [[0, 78, 3]], [[0, 79, 1], [1, 77, 1], [2, 74, 1]], [[0, 76, 2], [2, 72, 1]], [[0, 77, 3]], []];

export const PARTITURAS: Record<Cancion, Partitura> = {
  musgo: {
    bpm: 66, pulsos: 4, sala: 4, volumen: .9,
    secciones: [
      { compases: 8, voces: { piano: [...manoIzquierda(SOL), ...melodia(frase, .55)] } },
      { compases: 8, voces: { piano: [...manoIzquierda(SOL), ...melodia(respuesta, .5)], colchon: colchon(SOL) } },
      { compases: 8, voces: { piano: [...manoIzquierda(MI), ...melodia(lejos, .5)], colchon: colchon(MI), campana: [[3, 2, 86, 2, .25], [7, 2, 81, 2, .25]] } },
      // Respiro: casi solo el colchón, para que no canse
      { compases: 4, voces: { colchon: colchon([SOL[3], SOL[4], SOL[5], SOL[7]]), piano: [[0, 1, 71, 3, .35], [2, 0, 74, 3, .35], [3, 1, 69, 3, .3]], campana: [[1, 2, 83, 2, .2]] } },
    ],
  },
  invernadero: {
    bpm: 96, pulsos: 3, sala: 2.4, volumen: .8,
    secciones: [
      { compases: 16, voces: { solista: melodia(brote, .6), bajo: compasDeBajo(RIEGO), arpegio: arpegios(RIEGO, .3) } },
      { compases: 16, voces: { solista: melodia(hojas, .5), bajo: compasDeBajo(LUZ), arpegio: arpegios(LUZ, .22), colchon: colchon(LUZ, 1, 3) } },
      { compases: 16, voces: { campana: melodia(brote, .4, 12), solista: melodia(brote, .35), bajo: compasDeBajo(RIEGO), colchon: colchon(RIEGO, 1, 3) } },
      { compases: 8, voces: { arpegio: arpegios(LUZ.slice(0, 8), .38), bajo: compasDeBajo(LUZ.slice(0, 8)).filter(n => !n[1]), colchon: colchon(LUZ.slice(0, 8), 1, 3) } },
    ],
  },
};
