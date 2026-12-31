import { Azar, elige, entero } from './azar';
import { Casilla, Cosa, creaNivel, esSolido, Nivel, NombreTema, Punto, Suelo, TipoCosa } from './nivel';

export const PLANTAS: Record<NombreTema, { alto: TipoCosa[]; bajo: TipoCosa[]; hito: TipoCosa }> = {
  pradera: { alto: ['arbol'], bajo: ['seta', 'roca'], hito: 'molino' },
  otono: { alto: ['arbol', 'pino'], bajo: ['seta', 'seta', 'roca'], hito: 'casa' },
  nieve: { alto: ['pino'], bajo: ['roca'], hito: 'casa' },
  costa: { alto: ['arbol'], bajo: ['roca'], hito: 'faro' },
  cerezos: { alto: ['arbol'], bajo: ['seta', 'roca'], hito: 'casa' },
  noche: { alto: ['pino', 'arbol'], bajo: ['seta'], hito: 'faro' },
  selva: { alto: ['arbol'], bajo: ['seta', 'roca'], hito: 'casa' },
  nubes: { alto: ['arbol'], bajo: ['roca'], hito: 'molino' },
  farolillos: { alto: ['arbol', 'pino'], bajo: ['seta'], hito: 'casa' },
  volcan: { alto: ['pino'], bajo: ['roca', 'roca', 'seta'], hito: 'casa' },
  relojes: { alto: ['pino', 'arbol'], bajo: ['roca'], hito: 'molino' },
  aurora: { alto: ['pino'], bajo: ['roca', 'seta'], hito: 'faro' },
};

/**
 * Primeros niveles: terrazas anchas que bajan hacia el jugador, unidas por rampas que alternan de lado.
 * La dificultad (0 a 1) añade terrazas, huecos y agua. Devuelve null si no se llega rodando a todo.
 */
export function construyeTerrazas(r: Azar, dif: number, tema: NombreTema): Nivel | null {
  const mapa = new Map<string, Casilla>(), cosas: Cosa[] = [], ruta: Punto[] = [], girado = r() < .5;
  const terrazas = Math.min(5, 3 + Math.floor(dif * 1.7 + r() * .7));
  const pon = (x: number, y: number, h: number, k: Suelo) => mapa.set(x + ',' + y, { h, k });
  const hay = (x: number, y: number) => mapa.get(x + ',' + y);
  const fila = (i: number) => 1 + i * 3;
  const franja = (i: number): [number, number] => [Math.max(0, fila(i) - 5 + entero(r, 0, 1)), fila(i) + 4 + entero(r, 0, 1)];

  const F = Array.from({ length: terrazas }, (_, i) => franja(i));
  let alLadoAlto = r() < .5;
  const rampas = Array.from({ length: terrazas - 1 }, (_, i) => {
    const lo = Math.max(F[i][0], F[i + 1][0]), hi = Math.min(F[i][1], F[i + 1][1]);
    const x = alLadoAlto ? hi - entero(r, 0, 1) : lo + entero(r, 0, 1);
    alLadoAlto = !alLadoAlto;
    return x;
  });
  const primera = rampas[0] > (F[0][0] + F[0][1]) / 2;
  const ultima = rampas.at(-1)! > (F.at(-1)![0] + F.at(-1)![1]) / 2;
  const entradas = [primera ? F[0][0] + 1 : F[0][1] - 1, ...rampas];
  const salidas = [...rampas, ultima ? F.at(-1)![0] + 1 : F.at(-1)![1] - 1];

  // Fondo elevado detrás de la salida, solo decorativo
  for (let x = F[0][0]; x <= Math.min(4, F[0][1]); x++) pon(x, 0, terrazas, 'g');

  for (let i = 0; i < terrazas; i++) {
    const y = fila(i), h = terrazas - 1 - i, [a, b] = F[i], en = entradas[i], sa = salidas[i];
    if (Math.abs(en - sa) < 2) return null;
    const [m, M] = [Math.min(en, sa), Math.max(en, sa)], cruce = entero(r, m + 1, M - 1), paso = Math.sign(sa - en);
    const enCamino = (x: number, f: number) => x >= m && x <= M && (f === 0 ? (x - cruce) * paso <= 0 : (x - cruce) * paso >= 0);
    for (let x = a; x <= b; x++) for (const f of [0, 1]) {
      if (enCamino(x, f)) pon(x, y + f, h, 'p');
      else if (!(x > m && x < M && r() < dif * .6)) pon(x, y + f, h, 'g');
    }
    // Un arroyo con puente donde el camino mide una casilla de ancho
    const c = entero(r, m + 1, M - 1);
    if (c !== cruce && r() < .35 + dif * .3) { const f = enCamino(c, 0) ? 0 : 1; pon(c, y + f, h, 'b'); if (hay(c, y + 1 - f)) pon(c, y + 1 - f, h, 'w'); }
    if (i < terrazas - 1) pon(sa, y + 2, h - 1, 'N');
    ruta.push([en + .5, y + .5], [cruce + .5, y + .5], [cruce + .5, y + 1.5], [sa + .5, y + 1.5]);
  }

  const fin = terrazas - 1, meta: Cosa = { tipo: 'meta', x: salidas[fin], y: fila(fin) + 1 };
  const salida: Punto = [entradas[0], fila(0)];
  cosas.push(meta);

  // Una estrella en dos terrazas distintas, fuera del camino siempre que se pueda
  const turnos = Array.from({ length: terrazas }, (_, i) => i).sort(() => r() - .5).slice(0, 2);
  for (const i of turnos) {
    const libres: Punto[] = [];
    for (let x = F[i][0]; x <= F[i][1]; x++) for (const f of [0, 1]) if (hay(x, fila(i) + f)?.k === 'g') libres.push([x, fila(i) + f]);
    if (!libres.length) return null;
    const lejos = libres.sort((p, q) => Math.abs(q[0] - entradas[i]) - Math.abs(p[0] - entradas[i]));
    const [x, y] = elige(r, lejos.slice(0, 4));
    cosas.push({ tipo: 'estrella', x, y });
  }

  // Decoración: lo alto detrás y lo pequeño delante, para no tapar la bola
  const planta = PLANTAS[tema], ocupada = (x: number, y: number) => cosas.some(c => c.x === x && c.y === y);
  let hito = false;
  for (const [clave, c] of mapa) {
    const [x, y] = clave.split(',').map(Number);
    if (c.k !== 'g' || ocupada(x, y) || (x === salida[0] && y === salida[1])) continue;
    const detras = y === 0 || (y - 1) % 3 === 0, v = r();
    if (!hito && y > 0 && detras && v < .12) { cosas.push({ tipo: planta.hito, x, y, escala: planta.hito === 'faro' ? .7 : 1 }); hito = true; }
    else if (v < (y === 0 ? .7 : detras ? .4 : .1)) cosas.push({ tipo: elige(r, planta.alto), x, y, escala: detras ? .9 + r() * .25 : .72 });
    else if (v > .72) cosas.push({ tipo: elige(r, planta.bajo), x, y });
  }

  if (!alcanzable(mapa, cosas, salida)) return null;
  if (!girado) return creaNivel(mapa, cosas, ruta, tema);
  const espejo = new Map([...mapa].map(([k, c]) => [k.split(',').reverse().join(','), { h: c.h, k: c.k === 'N' ? 'W' : c.k } as Casilla]));
  return creaNivel(espejo, cosas.map(c => ({ ...c, x: c.y, y: c.x })), ruta.map(([x, y]) => [y, x] as Punto), tema);
}

/** ¿Se llega rodando a la meta y a todas las estrellas? */
function alcanzable(mapa: Map<string, Casilla>, cosas: Cosa[], salida: Punto): boolean {
  const muros = new Set(cosas.filter(c => esSolido(c.tipo)).map(c => c.x + ',' + c.y)), vistas = new Set([salida.join(',')]), cola: Punto[] = [salida];
  while (cola.length) {
    const [x, y] = cola.pop()!, c = mapa.get(x + ',' + y)!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = x + dx + ',' + (y + dy), d = mapa.get(k);
      if (!d || d.k === 'w' || muros.has(k) || vistas.has(k)) continue;
      const llano = c.k !== 'N' && d.k !== 'N' && c.h === d.h;
      const rampa = dx === 0 && ((d.k === 'N' && (dy > 0 ? c.h === d.h + 1 : c.h === d.h)) || (c.k === 'N' && (dy > 0 ? d.h === c.h : d.h === c.h + 1)));
      if (llano || rampa) { vistas.add(k); cola.push([x + dx, y + dy]); }
    }
  }
  return cosas.every(c => esSolido(c.tipo) || c.tipo === 'seta' || vistas.has(c.x + ',' + c.y));
}
