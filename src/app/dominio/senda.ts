import { Azar, elige, entero } from './azar';
import { Mecanica } from './mecanicas';
import { Casilla, Cosa, creaNivel, Nivel, NombreTema, Punto, Suelo } from './nivel';
import { PLANTAS } from './terrazas';

export interface Receta {
  /** Obstáculos en orden de aparición. */
  retos: readonly Mecanica[];
  /** De 0 a 1: alarga los obstáculos y los encadena. */
  dureza: number;
  /** De 0 a 1: hierba a los lados del camino. */
  verde: number;
  /** Obstáculos entre dos puntos de control. */
  control: number;
}
interface Paso extends Casilla { x: number; y: number; }
const RUMBOS: readonly Punto[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const llana = (k: Suelo) => k === 'p' || k === 's';
/** Medidas en pantalla, en anchos de casilla. */
const MAX_ANCHO = 8.4, MAX_ALTO = 15, ALTO = .44;
const pantalla = (x: number, y: number, h: number): Punto => [(x - y) / 2, (x + y + 1) / 4 - h * ALTO];

/** Camino de una casilla de ancho que baja hacia el jugador y encadena obstáculos. Devuelve null si se pisa a sí mismo o algo queda tapado. */
export function construyeSenda(r: Azar, receta: Receta, tema: NombreTema): Nivel | null {
  const camino: Paso[] = [{ x: 0, y: 0, h: 0, k: 'p' }], orden = [0], ruta: Punto[] = [[.5, .5]], huecos = new Set<string>(), sueltas: Paso[] = [];
  const d = receta.dureza;
  let x = 0, y = 0, h = 0, n = 0, seguidas = 1, rumbo: Punto = r() < .5 ? [1, 0] : [0, 1], bien = true;

  /** Un tramo nuevo no puede acercarse a los anteriores: abriría atajos. */
  const libre = () => camino.every((c, i) => { const ax = Math.abs(c.x - x), ay = Math.abs(c.y - y); return ax + ay === n - orden[i] || Math.max(ax, ay) >= 3; }) && sueltas.every(c => Math.max(Math.abs(c.x - x), Math.abs(c.y - y)) >= 2 || c.k === 'u');
  const mueve = () => { x += rumbo[0]; y += rumbo[1]; n++; if (!libre()) bien = false; };
  const anda = (veces: number, k: Suelo = 'p', extra: Partial<Casilla> = {}) => { for (let i = 0; i < veces; i++) { mueve(); camino.push({ x, y, h, k, ...extra }); orden.push(n); ruta.push([x + .5, y + .5]); seguidas = llana(k) ? seguidas + 1 : 0; } };
  const hueco = (veces: number, baja: number) => { for (let i = 0; i < veces; i++) { mueve(); huecos.add(x + ',' + y); } h -= baja; };
  const gira = (atras = false) => {
    const lados = RUMBOS.filter(([a, b]) => a * rumbo[0] + b * rumbo[1] === 0), delante = lados.find(([a, b]) => a + b > 0)!, detras = lados.find(([a, b]) => a + b < 0)!;
    // Hacia atrás solo si el camino no se sale por un lado de la pantalla
    const centro = Math.abs(pantalla(x + delante[0] * 4, y + delante[1] * 4, 0)[0]);
    rumbo = atras || r() < (centro > 3.2 ? .75 : .22) ? detras : delante; seguidas = 1;
  };
  const carrerilla = () => { if (seguidas < 2) anda(2 - seguidas); };

  const pieza: Record<Mecanica, () => void> = {
    salto: () => { carrerilla(); hueco(1, 1); anda(2); if (r() < d * .7) { hueco(1, 1); anda(2); } },
    cae: () => { anda(entero(r, 2, 3 + Math.round(d)), 'c'); if (r() < d * .6) { anda(1); gira(); anda(2, 'c'); } anda(1); },
    hielo: () => { anda(entero(r, 3, 4), 'i'); if (r() < d * .5) { anda(1); gira(); anda(3, 'i'); } anda(2); },
    cinta: () => { const lado: Punto = [rumbo[1], rumbo[0]], v = r(); anda(entero(r, 2, 3), 'f', { d: v < d * .4 ? lado : v < .75 ? [-rumbo[0], -rumbo[1]] : rumbo }); anda(2); },
    trampolin: () => { carrerilla(); anda(1, 't'); hueco(2, r() < .5 ? 1 : 0); anda(2); },
    ascensor: () => { if (rumbo[0] + rumbo[1] > 0) { gira(true); anda(1); } anda(1, 'e', { fase: r() }); h++; anda(2); },
    viento: () => { const s = r() < .5 ? 1 : -1; anda(entero(r, 3, 4), 'v', { d: [rumbo[1] * s, rumbo[0] * s], fase: r() }); anda(1); },
    compas: () => { const fase = r(); anda(entero(r, 2, 3), 'x', { fase }); anda(1); if (r() < d * .6) { anda(1); anda(2, 'x', { fase: (fase + .5) % 1 }); anda(1); } },
    boton: () => {
      const s = r() < .5 ? 1 : -1, bx = x + rumbo[1] * s, by = y + rumbo[0] * s;
      sueltas.push({ x: bx, y: by, h, k: 'u' }); ruta.push([bx + .5, by + .5], [x + .5, y + .5]);
      anda(1); anda(entero(r, 2, 3), 'y'); anda(1);
    },
  };

  anda(entero(r, 1, 2));
  receta.retos.forEach((m, i) => {
    if (!bien) return;
    if (i && r() < .8) { gira(); anda(entero(r, 1, 2)); }
    // De vez en cuando, una rampa para respirar
    if (rumbo[0] + rumbo[1] > 0 && r() < .3 - d * .15) { h--; anda(1, rumbo[0] ? 'W' : 'N'); anda(1); }
    pieza[m]();
    if ((i + 1) % receta.control === 0 && i < receta.retos.length - 1) camino.at(-1)!.k = 's';
  });
  if (r() < .6) gira();
  anda(entero(r, 1, 2));
  if (!bien) return null;

  // Alturas desde cero y límites de pantalla
  const todas = [...camino, ...sueltas], suelo = Math.min(...todas.map(c => c.h));
  todas.forEach(c => c.h -= suelo);
  const P = todas.map(c => pantalla(c.x, c.y, c.h)), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  if (Math.max(...xs) - Math.min(...xs) + 1 > MAX_ANCHO || Math.max(...ys) - Math.min(...ys) > MAX_ALTO) return null;
  /** ¿Lo que se levanta `alza` sobre `f` tapa el centro de `c`? */
  const tapa = (f: Paso, c: Paso, alza: number) => {
    if (f.x + f.y <= c.x + c.y) return false;
    const [fx, fy] = pantalla(f.x, f.y, f.h), [cx, cy] = pantalla(c.x, c.y, c.h), lejos = Math.abs(fx - cx);
    return lejos < (alza ? .6 : .5) && cy + (c.k === 'u' && !alza ? .2 : .1) > fy - (alza || .25 * (1 - lejos * 2));
  };
  const alza = (c: Paso) => (c.k === 'e' ? .55 : 0);
  if (todas.some(f => todas.some(c => tapa(f, c, alza(f))))) return null;

  const mapa = new Map<string, Casilla>(), cosas: Cosa[] = [], clave = (a: number, b: number) => a + ',' + b;
  for (const { x: a, y: b, ...c } of todas) mapa.set(clave(a, b), c);
  const fin = camino.at(-1)!;
  cosas.push({ tipo: 'meta', x: fin.x, y: fin.y });

  /** Huecos junto a una casilla llana en los que cabe otra sin abrir atajos ni tapar el camino. */
  const vecinas = (c: Paso, i: number): Paso[] => !llana(c.k) ? [] : RUMBOS.map(([a, b]): Paso => ({ x: c.x + a, y: c.y + b, h: c.h, k: 'g' })).filter(v =>
    !mapa.has(clave(v.x, v.y)) && !huecos.has(clave(v.x, v.y))
    && todas.every((o, j) => { const l = Math.abs(o.x - v.x) + Math.abs(o.y - v.y), cerca = j < camino.length && Math.abs(j - i) <= 2; return cerca ? l > 1 || o === c || (llana(o.k) && o.h === c.h) : Math.max(Math.abs(o.x - v.x), Math.abs(o.y - v.y)) > 1; })
    && !todas.some(o => tapa(v, o, 0)));
  const pon = (v: Paso) => { mapa.set(clave(v.x, v.y), { h: v.h, k: v.k }); };

  // Una estrella en cada mitad, fuera del camino
  for (const [a, b] of [[1, .5], [.5, 1]] as const) {
    const [i0, i1] = a === 1 ? [2, camino.length * b] : [camino.length * a, camino.length - 1], sitios = camino.flatMap((c, i) => i >= i0 && i < i1 ? vecinas(c, i) : []);
    if (!sitios.length) return null;
    const e = elige(r, sitios);
    if (r() < d - .35) e.k = 'c';
    pon(e); cosas.push({ tipo: 'estrella', x: e.x, y: e.y });
  }

  // Hierba y plantas: lo alto solo donde no tape
  const planta = PLANTAS[tema];
  let hito = false;
  camino.forEach((c, i) => {
    const extremo = i === 0 || i === camino.length - 1;
    for (const v of vecinas(c, i)) {
      if (r() > (extremo ? .85 : receta.verde)) continue;
      pon(v);
      const q = r(), alto = !todas.some(o => tapa(v, o, .95)) && !cosas.some(o => tapa(v, { ...o, h: mapa.get(clave(o.x, o.y))!.h, k: 'p' }, .95));
      if (alto && !hito && !extremo && q < .3) { cosas.push({ tipo: planta.hito, x: v.x, y: v.y, escala: planta.hito === 'faro' ? .7 : .95 }); hito = true; }
      else if (alto && q < .75) cosas.push({ tipo: elige(r, planta.alto), x: v.x, y: v.y, escala: .85 + r() * .25 });
      else if (q > .6) cosas.push({ tipo: elige(r, planta.bajo), x: v.x, y: v.y });
    }
  });
  return creaNivel(mapa, cosas, ruta, tema);
}
