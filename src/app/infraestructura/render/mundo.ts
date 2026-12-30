import { Casilla, Cosa, Punto, Terreno } from '../../dominio/nivel';
import { mundoDe, MUNDOS, POR_MUNDO, TOTAL_NIVELES } from '../../dominio/mundos';
import { Pincel, prepara } from './pincel';

/** El mapa de niveles es un terreno continuo que se dibuja por franjas, una por mundo. */
const W = 52, PASO = 96, PIE = 190, CIMA = 170;
export const ALTO_MUNDO = PIE + CIMA + (TOTAL_NIVELES - 1) * PASO;
const y0 = (i: number) => ALTO_MUNDO - PIE - i * PASO;
export const nodo = (numero: number, ancho: number) => ({ x: ancho / 2 + 108 * Math.sin((numero - 1) * .95 + .4), y: y0(numero - 1) });

/** Franja vertical, en píxeles, que ocupa cada mundo. */
export function franja(mundo: number): { arriba: number; alto: number } {
  const abajo = mundo === 0 ? ALTO_MUNDO : y0(mundo * POR_MUNDO - .5), arriba = mundo === MUNDOS.length - 1 ? 0 : y0((mundo + 1) * POR_MUNDO - .5);
  return { arriba, alto: abajo - arriba };
}
const azar = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

export function dibujaFranja(cv: HTMLCanvasElement, mundo: number, ancho: number) {
  const f = franja(mundo), g = prepara(cv, ancho, f.alto), mapa = new Map<string, Casilla>(), celdas: Punto[] = [], cosas: Cosa[] = [];
  const s0 = Math.floor(f.arriba / (W / 4)) - 5, s1 = Math.ceil((f.arriba + f.alto) / (W / 4)) + 14, q1 = Math.ceil(ancho / W) + 2;
  for (let s = s0; s < s1; s++) for (let q = -q1; q <= q1; q++) {
    if ((s + q) & 1) continue;
    const x = (s + q) / 2, y = (s - q) / 2, px = q * W / 2, py = (s + 1) * W / 4, u0 = (ALTO_MUNDO - PIE - py) / PASO;
    let d = 1e9;
    for (let u = u0 - 1.2; u <= u0 + 1.2; u += .1) d = Math.min(d, Math.hypot(108 * Math.sin(u * .95 + .4) - px, (y0(u) - py) * 1.25));
    const r = azar(x, y), enRio = Math.abs((u0 - 4.5 - 11 * Math.round((u0 - 4.5) / 11)) * PASO - Math.sin(px / 60) * 16) < 24 && u0 > 3 && u0 < TOTAL_NIVELES - 2, camino = d < 19;
    const c: Casilla = { h: 1, k: camino ? (enRio ? 'b' : 'p') : enRio ? 'w' : 'g' };
    if (!enRio && d > 84) c.h = r > .72 ? 3 : 2;
    mapa.set(x + ',' + y, c); celdas.push([x, y]);
    const t = temaEn(x, y);
    if (c.k !== 'g' || d <= 56) continue;
    if (r > .5 && r < .7) cosas.push({ tipo: t === 'nieve' || ((t === 'otono' || t === 'noche') && r > .6) ? 'pino' : 'arbol', x, y, escala: 1.05 });
    else if (r < .05) cosas.push({ tipo: 'casa', x, y });
    else if (r < .1) cosas.push({ tipo: 'roca', x, y });
    else if (r < .15) cosas.push({ tipo: 'seta', x, y, escala: 1.1 });
    else if (r < .165) cosas.push({ tipo: t === 'pradera' || t === 'cerezos' ? 'molino' : t === 'costa' ? 'faro' : 'casa', x, y, escala: t === 'costa' ? .8 : 1.1 });
  }
  const terreno: Terreno = { celdas, cosas, casilla: (x, y) => mapa.get(x + ',' + y) ?? null, tema: temaEn };
  new Pincel(g, terreno, { W, ox: ancho / 2, oy: W * .44 - f.arriba }).dibuja(1);
}

function temaEn(x: number, y: number) {
  const u = (ALTO_MUNDO - PIE - (x + y + 1) * W / 4) / PASO;
  return MUNDOS[mundoDe(Math.max(1, Math.ceil(u + .5)))].tema;
}
