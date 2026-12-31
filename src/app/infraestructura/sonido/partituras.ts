import { Cancion } from '../../dominio/ajustes';

/** Cuatro compases de 16 pasos. Las notas son números MIDI. */
export interface Partitura { bpm: number; acordes: number[][]; melodia: Record<number, number>; ritmo: number[]; armonico: [number, number]; dura: number; }
export const PASOS = 64;
export const PARTITURAS: Record<Cancion, Partitura> = {
  paseo: {
    bpm: 84, acordes: [[53, 57, 60, 64], [50, 53, 57, 60], [46, 53, 58, 62], [48, 55, 58, 64]], ritmo: [0, 6, 8, 14], armonico: [5.4, .16], dura: 1.1,
    melodia: { 0: 77, 3: 76, 6: 72, 10: 69, 16: 74, 19: 72, 22: 69, 28: 65, 32: 70, 35: 74, 38: 77, 42: 74, 48: 76, 51: 74, 54: 72, 58: 67 },
  },
  merienda: {
    bpm: 104, acordes: [[55, 59, 62, 66], [52, 55, 59, 62], [57, 60, 64, 67], [50, 54, 57, 60]], ritmo: [0, 3, 6, 10, 12], armonico: [3, .3], dura: .8,
    melodia: { 0: 74, 2: 78, 4: 79, 7: 74, 12: 71, 16: 76, 18: 79, 20: 83, 23: 79, 28: 74, 32: 72, 34: 76, 36: 81, 39: 79, 44: 76, 48: 78, 51: 74, 54: 72, 58: 69, 60: 66 },
  },
};
