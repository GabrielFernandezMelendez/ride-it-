import { Azar, azarDe, elige } from './azar';
import { disponibles, estreno, Mecanica } from './mecanicas';
import { Nivel, NombreTema } from './nivel';
import { pilota } from './piloto';
import { construyeSenda, Receta } from './senda';
import { construyeTerrazas } from './terrazas';

/** Niveles con terrazas anchas, para aprender a rodar. */
const APRENDIZAJE = 5;

/** Mismo mapa para la misma semilla. Solo valen los que el jugador automático termina sin caerse. */
function busca(semilla: number, holgura: number, construye: (r: Azar, intento: number) => Nivel | null): Nivel {
  for (let intento = 0; intento < 4000; intento++) {
    const n = construye(azarDe(semilla + intento * 7919), intento), s = n && pilota(n);
    // El objetivo sale de la marca del piloto, redondeado a segundos
    if (n && s) return { ...n, objetivoMs: Math.ceil(s.ms * holgura / 1000) * 1000 };
  }
  throw new Error('No se ha podido generar el mapa ' + semilla);
}

/** Si un mapa se resiste, se quita un obstáculo cada mil intentos. */
const conSenda = (receta: Receta, tema: NombreTema) => (r: Azar, intento: number) => construyeSenda(r, { ...receta, retos: receta.retos.slice(0, Math.max(1, receta.retos.length - Math.floor(intento / 1000))) }, tema);

/** Obstáculos de un nivel: la mecánica más reciente sale siempre y el resto se reparte entre las anteriores. */
export function recetaDe(numero: number, total: number, r: Azar): Receta {
  const hay = disponibles(numero), nueva = hay.at(-1)!, avance = (numero - APRENDIZAJE - 1) / (total - APRENDIZAJE - 1);
  if (estreno(numero)) return { retos: [nueva, nueva, ...(hay.length > 1 ? [elige(r, hay.slice(0, -1))] : [])], dureza: 0, verde: .35, control: 1 };
  const cuantos = Math.round(3 + avance * 4 + r() * .8), retos: Mecanica[] = Array.from({ length: cuantos }, () => elige(r, hay));
  retos[Math.floor(r() * cuantos)] = nueva;
  return { retos, dureza: avance, verde: .3 * (1 - avance) + .06, control: avance < .45 ? 1 : 2 };
}

export function generaNivel(semilla: number, numero: number, total: number, tema: NombreTema): Nivel {
  const holgura = 2.3 - .6 * numero / total;
  if (numero <= APRENDIZAJE) return busca(semilla, holgura, r => construyeTerrazas(r, (numero - 1) / 12, tema));
  const receta = recetaDe(numero, total, azarDe(semilla));
  return busca(semilla, holgura, conSenda(receta, tema));
}

/** Mapa del día: cuatro o cinco obstáculos de dos o tres mecánicas. */
export function generaMapaDelDia(semilla: number, tema: NombreTema): { nivel: Nivel; mecanicas: Mecanica[] } {
  const r = azarDe(semilla), todas: Mecanica[] = ['cae', 'hielo', 'cinta', 'trampolin', 'ascensor', 'viento', 'compas', 'boton'];
  const mecanicas: Mecanica[] = ['salto', ...todas.map(m => [r(), m] as const).sort((a, b) => a[0] - b[0]).slice(0, r() < .5 ? 1 : 2).map(p => p[1])];
  const retos = [...mecanicas, ...Array.from({ length: r() < .5 ? 1 : 2 }, () => elige(r, mecanicas)), elige(r, mecanicas)].map(m => [r(), m] as const).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  return { mecanicas, nivel: busca(semilla, 1.9, conSenda({ retos, dureza: .6, verde: .15, control: 2 }, tema)) };
}
