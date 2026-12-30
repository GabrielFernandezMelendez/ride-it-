import { Casilla, Cosa, creaNivel, Nivel, NombreTema, Punto, Suelo } from './nivel';

function desde(h: string[], k: string[], cosas: Cosa[], ruta: Punto[], tema: NombreTema): Nivel {
  const m = new Map<string, Casilla>();
  h.forEach((f, y) => [...f].forEach((c, x) => m.set(x + ',' + y, { h: +c, k: k[y][x] as Suelo })));
  return creaNivel(m, cosas, ruta, tema);
}
/** Isla de la portada: la bola la recorre sola. */
export const islaPortada = () => desde(
  ['2222222', '2222222', '1111111', '1111111', '1111111', '0000000', '0000000', '0000000'],
  ['ggggggg', 'gpppppg', 'gggggNg', 'gpppppg', 'ggggggg', 'gNggggw', 'gpppppg', 'ggggggg'],
  [{ tipo: 'arbol', x: 0, y: 0, escala: 1.15 }, { tipo: 'molino', x: 3, y: 0, escala: 1.25 }, { tipo: 'arbol', x: 6, y: 0 }, { tipo: 'seta', x: 0, y: 1 }, { tipo: 'casa', x: 2, y: 2 }, { tipo: 'arbol', x: 0, y: 3 }, { tipo: 'roca', x: 6, y: 4 }, { tipo: 'arbol', x: 3, y: 5 }, { tipo: 'seta', x: 2, y: 7 }, { tipo: 'arbol', x: 6, y: 7, escala: .9 }, { tipo: 'meta', x: 5, y: 6 }],
  [[1.5, 1.5], [5.5, 1.5], [5.5, 3.5], [1.5, 3.5], [1.5, 6.5], [5.5, 6.5]], 'pradera');
/** Rincón junto a la bandera, para la pantalla de resultado. */
export const podio = (tema: NombreTema) => desde(['111', '100', '100'], ['ggg', 'gpp', 'gpp'], [{ tipo: tema === 'nieve' ? 'pino' : 'arbol', x: 0, y: 0 }, { tipo: 'seta', x: 0, y: 2, escala: 1.1 }, { tipo: 'meta', x: 2, y: 1 }], [[1.62, 2.4]], tema);
/** Pista en la que la bola da vueltas mientras se elige su color. */
export const pistaDePrueba = () => desde(['1111', '1000', '1000', '1000'], ['gggg', 'gppp', 'gpgp', 'gppp'], [{ tipo: 'arbol', x: 0, y: 0 }, { tipo: 'seta', x: 3, y: 0 }, { tipo: 'arbol', x: 0, y: 3, escala: .8 }], [[1.5, 1.5], [3.5, 1.5], [3.5, 3.5], [1.5, 3.5], [1.5, 1.5]], 'pradera');
