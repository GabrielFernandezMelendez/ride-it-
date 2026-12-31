import { AspectoBola } from '../../dominio/bola';
import { altura, Casilla, Cosa, esquinas, esRampa, Suelo, Terreno, VACIO } from '../../dominio/nivel';
import { Bola } from '../../dominio/simulacion';
import { TEMAS } from './temas';

type P2 = [number, number];
/** Tamaño de casilla y posición en pantalla del vértice (0,0). */
export interface Vista { W: number; ox: number; oy: number; }

/** Color de la tapa de las casillas especiales, en ajedrez. */
const TAPAS: Partial<Record<Suelo, P2S>> = { c: ['#e9b872', '#dfaa60'], i: ['#c9f0fb', '#b5e6f6'], f: ['#6b6fb0', '#6165a5'], t: ['#ff9d5c', '#f79150'], e: ['#b69cf0', '#a98de8'], v: ['#dff5ee', '#d0eee4'], x: ['#ff9fc0', '#f78fb3'], u: ['#ffe08a', '#ffd873'], y: ['#ffd15c', '#f7c548'] };
type P2S = [string, string];
const VUELTA = Math.PI * 2, SOMBRA = 'rgba(50,25,70,.2)', ALTO = .44;
const azar = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)');
export const quieto = () => movimientoReducido.matches;

/** Calcula la vista con la que un terreno entero cabe en un hueco de la pantalla. */
export function encuadra(t: Terreno, ancho: number, alto: number, margen: { arriba: number; abajo: number; lados: number }, maximo = 64): Vista {
  let x0 = 9e9, x1 = -9e9, y0 = 9e9, y1 = -9e9;
  const mira = (u: number, v: number, z: number) => { const px = (u - v) / 2, py = (u + v) / 4 - z * ALTO; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); };
  for (const [x, y] of t.celdas) { const h = t.casilla(x, y)!.h; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) mira(x + u, y + v, h); mira(x + 1, y + 1, -1.2); }
  for (const c of t.cosas) { const alt = { arbol: 2.6, pino: 2.6, molino: 3.1, faro: 4.6, casa: 2 }[c.tipo as string]; if (alt) mira(c.x + .5, c.y + .5, t.casilla(c.x, c.y)!.h + alt * (c.escala ?? 1)); }
  const libreX = ancho - margen.lados * 2, libreY = alto - margen.arriba - margen.abajo, W = Math.min(libreX / (x1 - x0), libreY / (y1 - y0), maximo);
  return { W, ox: ancho / 2 - (x0 + x1) / 2 * W, oy: margen.arriba + libreY / 2 - (y0 + y1) / 2 * W };
}

/** Si el mapa entero se vería demasiado pequeño, lo dibuja a un tamaño cómodo y dice cuánto puede desplazarse la cámara. */
export function encuadraPartida(t: Terreno, ancho: number, alto: number, margen: { arriba: number; abajo: number; lados: number }, minimo = 42): { vista: Vista; sobra: number } {
  const todo = encuadra(t, ancho, alto, margen);
  if (todo.W >= minimo) return { vista: todo, sobra: 0 };
  const porAncho = encuadra(t, ancho, 1e5, margen), W = Math.max(todo.W, Math.min(minimo, porAncho.W)), libre = alto - margen.arriba - margen.abajo;
  return { vista: { W, ox: ancho / 2 + (todo.ox - ancho / 2) * W / todo.W, oy: margen.arriba + libre / 2 + (todo.oy - margen.arriba - libre / 2) * W / todo.W }, sobra: Math.max(0, libre * (W / todo.W - 1) / 2) };
}
/** Altura en pantalla de la bola, para que la cámara la siga. */
export const enPantalla = (v: Vista, x: number, y: number, z: number) => v.oy + (x + y) * v.W / 4 - z * v.W * ALTO;

/** Punto medio de una lista de esquinas. */
function centro(p: P2[]): P2 { return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
}

/** Dibuja un terreno isométrico en un canvas 2D, de atrás hacia delante. */
export class Pincel {
  private readonly porCelda = new Map<string, Cosa[]>();
  constructor(private readonly g: CanvasRenderingContext2D, private readonly n: Terreno, private readonly v: Vista, cosas: readonly Cosa[] = n.cosas) {
    for (const c of cosas) { const k = c.x + ',' + c.y; this.porCelda.set(k, [...(this.porCelda.get(k) ?? []), c]); }
  }

  private punto(x: number, y: number, z: number): P2 { const { W, ox, oy } = this.v; return [ox + (x - y) * W / 2, oy + (x + y) * W / 4 - z * W * ALTO]; }
  private poli(pts: P2[], c: string) { const g = this.g; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = c; g.fill(); }
  private circ(x: number, y: number, r: number, c: string | CanvasGradient) { this.g.beginPath(); this.g.arc(x, y, r, 0, VUELTA); this.g.fillStyle = c; this.g.fill(); }
  private elip(x: number, y: number, a: number, b: number, c: string) { this.g.beginPath(); this.g.ellipse(x, y, a, b, 0, 0, VUELTA); this.g.fillStyle = c; this.g.fill(); }

  /** `t` en segundos. Con bola, las casillas y objetos que quedan delante la tapan. */
  dibuja(t: number, bola?: Bola, aspecto?: AspectoBola) {
    const una = ([x, y]: readonly [number, number]) => { this.celda(x, y, t); this.porCelda.get(x + ',' + y)?.forEach(c => this.cosa(c, t)); };
    if (!bola || !aspecto) { this.n.celdas.forEach(una); return; }
    const d0 = Math.floor(bola.x) + Math.floor(bola.y), delante: (readonly [number, number])[] = [];
    for (const c of this.n.celdas) {
      const d = c[0] + c[1];
      const tapa = (this.n.casilla(c[0], c[1])?.h ?? VACIO) > bola.z + .3 || this.porCelda.get(c[0] + ',' + c[1])?.some(o => o.tipo !== 'meta');
      if (d <= d0 || (d <= d0 + 2 && !tapa)) una(c); else delante.push(c);
    }
    this.bola(bola, aspecto);
    delante.forEach(una);
  }

  private celda(x: number, y: number, t: number) {
    const g = this.g, { W } = this.v, n = this.n, c = n.casilla(x, y);
    if (!c) return this.hueco(x, y);
    const T = TEMAS[n.tema(x, y)], e = esquinas(c), r = azar(x, y), viva = n.viva?.(x, y) ?? 0;
    // Lo que está a punto de irse tiembla
    const dx = viva && 'cxy'.includes(c.k) && !quieto() ? Math.sin(t * 60 + x) * W * .025 * viva : 0, P = (a: number, b: number, z: number): P2 => { const q = this.punto(a, b, z); return [q[0] + dx, q[1]]; };
    const A = P(x, y, e[0]), B = P(x + 1, y, e[1]), C = P(x + 1, y + 1, e[2]), D = P(x, y + 1, e[3]);
    this.cara(c, n.casilla(x, y + 1), D, C, e[3], e[2], T.izquierda, x, y + 1, x + 1, y + 1, false, r);
    this.cara(c, n.casilla(x + 1, y), B, C, e[1], e[2], T.derecha, x + 1, y, x + 1, y + 1, true, r);
    const par = (x + y) % 2 !== 0, especial = TAPAS[c.k], tapa = especial ? especial[par ? 0 : 1] : c.k === 'w' ? T.agua : c.k === 'b' ? '#b9773f' : c.k === 'g' ? (par ? T.hierba : T.hierba2) : (par ? T.camino : T.camino2);
    this.poli([A, B, C, D], tapa);
    g.strokeStyle = tapa; g.lineWidth = .8; g.stroke();
    if (especial || c.k === 's') this.especial(c, [A, B, C, D], x, y, t, viva);
    if (c.k === 'w') {
      const m = this.punto(x + .5, y + .5, e[0]), o = quieto() ? 0 : Math.sin(t * 1.4 + x + y) * W * .05;
      g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = W * .035; g.lineCap = 'round';
      g.beginPath(); g.moveTo(m[0] - W * .16 + o, m[1]); g.lineTo(m[0] + W * .04 + o, m[1]); g.stroke();
    }
    if (c.k === 'b') for (let i = 0; i < 5; i++) {
      const a = i / 5 + .02, b = a + .15, z = c.h + .05;
      this.poli([this.punto(x + a, y + .04, z), this.punto(x + b, y + .04, z), this.punto(x + b, y + .96, z), this.punto(x + a, y + .96, z)], i % 2 ? '#e0a467' : '#d39457');
    }
    if (esRampa(c.k)) {
      g.strokeStyle = 'rgba(120,70,40,.28)'; g.lineWidth = W * .03;
      for (let i = 1; i < 4; i++) {
        const f = i / 4, z = c.h + 1 - f, a = c.k === 'N' ? this.punto(x + .12, y + f, z) : this.punto(x + f, y + .12, z), b = c.k === 'N' ? this.punto(x + .88, y + f, z) : this.punto(x + f, y + .88, z);
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      }
      return;
    }
    // Sombra que proyectan los bloques más altos de detrás
    const vx = n.casilla(x - 1, y), vy = n.casilla(x, y - 1), so = 'rgba(50,25,70,.17)';
    if (vx && vx.h > c.h && !esRampa(vx.k)) this.poli([A, this.punto(x + .42, y, e[0]), this.punto(x + .42, y + 1, e[0]), D], so);
    if (vy && vy.h > c.h && !esRampa(vy.k)) this.poli([A, B, this.punto(x + 1, y + .2, e[0]), this.punto(x, y + .2, e[0])], so);
    if (c.k !== 'g' || r < .45) return;
    const q = this.punto(x + .25 + r * .4, y + .3 + azar(y, x) * .4, c.h);
    if (r > .8) {
      const f = T.flores[Math.floor(r * 97) % 3];
      for (let i = 0; i < 4; i++) this.circ(q[0] + Math.cos(i * VUELTA / 4) * W * .035, q[1] + Math.sin(i * VUELTA / 4) * W * .028 - W * .03, W * .032, f);
      this.circ(q[0], q[1] - W * .03, W * .024, f === '#ffd447' ? '#e98a2b' : '#ffc233');
    } else {
      g.strokeStyle = T.canto; g.lineWidth = W * .03; g.lineCap = 'round'; g.beginPath();
      for (const i of [-1, 0, 1]) { g.moveTo(q[0] + i * W * .03, q[1]); g.lineTo(q[0] + i * W * .055, q[1] - W * .07); }
      g.stroke();
    }
  }

  /** Rastro de una casilla que ahora mismo no está, para saber dónde volverá. */
  private hueco(x: number, y: number) {
    const c = this.n.fija?.(x, y), g = this.g, W = this.v.W;
    if (!c) return;
    const m = .1, pts = [[m, m], [1 - m, m], [1 - m, 1 - m], [m, 1 - m]].map(([a, b]) => this.punto(x + a, y + b, c.h));
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    g.setLineDash([W * .09, W * .08]); g.lineWidth = W * .04; g.strokeStyle = TEMAS[this.n.tema(x, y)].oscuro ? 'rgba(255,255,255,.6)' : 'rgba(59,35,64,.45)'; g.stroke(); g.setLineDash([]);
  }

  /** Lo que distingue a cada casilla especial. No depende solo del color. */
  private especial(c: Casilla, esq: P2[], x: number, y: number, t: number, viva: number) {
    const g = this.g, W = this.v.W, [mx, my] = centro(esq), dx = mx - this.punto(x + .5, y + .5, c.h)[0], z = c.h;
    const P = (a: number, b: number, k = 0): P2 => { const q = this.punto(x + a, y + b, z + k); return [q[0] + dx, q[1]]; };
    const linea = (pts: P2[], color: string, ancho: number) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = color; g.lineWidth = W * ancho; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
    switch (c.k) {
      case 's':
        this.elip(mx, my, W * .3, W * .15, viva ? '#57b061' : '#ffffff'); this.elip(mx, my, W * .2, W * .1, viva ? '#d8f2c4' : '#e7cfa6'); break;
      case 'c':
        linea([P(.15, .45), P(.4, .55), P(.5, .35), P(.8, .5)], '#8a5a34', .035); linea([P(.5, .35), P(.45, .12)], '#8a5a34', .035); linea([P(.4, .55), P(.55, .85)], '#8a5a34', .035); break;
      case 'i':
        linea([P(.2, .55), P(.55, .2)], 'rgba(255,255,255,.95)', .05); linea([P(.5, .75), P(.78, .47)], 'rgba(255,255,255,.95)', .035); break;
      case 'f': {
        const [a, b] = c.d!, corre = quieto() ? .5 : (t * 1.1) % 1;
        // Flechas que avanzan hacia donde empuja
        for (const k of [-.5, 0, .5]) {
          const f = k + corre * .5 - .1; if (Math.abs(f) > .42) continue;
          const pt = (u: number, l: number): P2 => P(.5 + a * u + b * l, .5 + b * u + a * l);
          linea([pt(f - .1, -.24), pt(f + .08, 0), pt(f - .1, .24)], '#fff1a8', .07);
        }
        break;
      }
      case 't':
        this.elip(mx, my, W * .34, W * .17, '#3b2340'); this.elip(mx, my - W * .06, W * .32, W * .16, '#ffffff'); this.elip(mx, my - W * .07, W * .23, W * .115, '#d63e2a'); break;
      case 'e':
        linea([P(.12, .12), P(.88, .12), P(.88, .88), P(.12, .88), P(.12, .12)], '#7a5bc4', .05);
        linea([[mx - W * .11, my - W * .02], [mx, my - W * .1], [mx + W * .11, my - W * .02]], '#ffffff', .055); linea([[mx - W * .11, my + W * .04], [mx, my + W * .12], [mx + W * .11, my + W * .04]], '#ffffff', .055); break;
      case 'v': {
        const [a, b] = c.d!, corre = quieto() ? .5 : (t * 1.6 + azar(x, y)) % 1;
        const raya = (l: number, k: number, fuerte: number) => { const u = (corre + k) % 1 - .5, q = (v: number): P2 => P(.5 + a * v + b * l, .5 + b * v + a * l, .18 + Math.sin((v + k) * 6) * .05); linea([q(u - .22), q(u - .07), q(u + .08), q(u + .22)], `rgba(74,140,160,${fuerte})`, .045); };
        // En calma se ven dos rayas quietas en el suelo; con la racha, tres que corren
        if (viva > .05) { raya(-.28, 0, viva); raya(0, .45, viva); raya(.28, .2, viva); }
        const flecha = (v: number, l: number): P2 => P(.5 + a * v + b * l, .5 + b * v + a * l);
        linea([flecha(.12, -.12), flecha(.26, 0), flecha(.12, .12)], 'rgba(74,140,160,.75)', .05); linea([flecha(-.26, 0), flecha(.24, 0)], 'rgba(74,140,160,.75)', .05); break;
      }
      case 'x':
        linea([P(.14, .14), P(.86, .14), P(.86, .86), P(.14, .86), P(.14, .14)], '#ffffff', .05); this.elip(mx - W * .045, my + W * .035, W * .055, W * .035, '#b03a68'); linea([[mx, my + W * .025], [mx, my - W * .12], [mx + W * .08, my - W * .08]], '#b03a68', .035); break;
      case 'u': {
        const alto = viva ? .02 : .1;
        this.elip(mx, my, W * .28, W * .14, '#3b2340'); this.elip(mx, my - W * alto * .5, W * .23, W * .115, '#a32917'); this.elip(mx, my - W * alto, W * .23, W * .115, '#e04a33'); break;
      }
      case 'y':
        for (const k of [.25, .5, .75]) linea([P(k, .1), P(k, .9)], '#c98a1e', .03);
    }
  }

  private cara(c: Casilla, vec: Casilla | null, p: P2, q: P2, zp: number, zq: number, color: string, xp: number, yp: number, xq: number, yq: number, derecha: boolean, r: number) {
    const e = vec && esquinas(vec), H = this.v.W * ALTO, g = this.g;
    const fina = 'cxy'.includes(c.k), bp = fina ? Math.max(c.h - .32, e ? e[0] : VACIO) : e ? e[0] : -1 - .55 * r, bq = fina ? bp : e ? e[derecha ? 3 : 1] : bp - .25 * azar(yp, xp);
    if (zp <= bp + .001 && zq <= bq + .001) return;
    this.poli([p, q, this.punto(xq, yq, Math.min(bq, zq)), this.punto(xp, yp, Math.min(bp, zp))], color);
    if (c.k === 'w' || fina || (zp - bp <= .3 && zq - bq <= .3)) return;
    // Borde ondulado que cuelga
    const T = TEMAS[this.n.tema(Math.floor(Math.min(xp, xq)), Math.floor(Math.min(yp, yq)) - (derecha ? 0 : 1))], k = 4;
    const X = (a: number) => p[0] + (q[0] - p[0]) * a, Y = (a: number) => p[1] + (q[1] - p[1]) * a + H * .16;
    g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(X(1), Y(1));
    for (let i = k; i > 0; i--) { const f = i / k, f2 = (i - 1) / k, m = (f + f2) / 2; g.quadraticCurveTo(X(m), Y(m) + H * (.12 + .16 * azar(xp * 7 + i, yp * 3)), X(f2), Y(f2)); }
    g.closePath(); g.fillStyle = c.k === 'g' ? T.canto : TAPAS[c.k]?.[1] ?? T.camino2; g.fill();
  }

  private cosa(o: Cosa, t: number) {
    if (o.cogida) return;
    const g = this.g, { x, y } = o, W = this.v.W, T = TEMAS[this.n.tema(x, y)], z = altura(this.n, x + .5, y + .5), [px, py] = this.punto(x + .5, y + .5, z), s = W * (o.escala ?? 1);
    const sombra = (r: number) => this.elip(px + s * .1, py + s * .03, s * r, s * r * .5, SOMBRA);
    const viento = quieto() ? 0 : Math.sin(t * 1.3 + x * 2 + y) * s * .015;
    switch (o.tipo) {
      case 'arbol':
        sombra(.36); this.poli([[px - s * .06, py], [px + s * .06, py], [px + s * .045, py - s * .4], [px - s * .045, py - s * .4]], '#7a4a35');
        for (const [a, b, r, i] of [[0, -.52, .3, 0], [-.13, -.62, .23, 1], [.12, -.68, .22, 1], [-.05, -.84, .2, 1], [-.12, -.8, .1, 2], [.05, -.93, .07, 2]]) this.circ(px + a * s - viento * b * 2, py + b * s, r * s, T.copa[i]);
        break;
      case 'pino':
        sombra(.32); this.poli([[px - s * .05, py], [px + s * .05, py], [px + s * .05, py - s * .2], [px - s * .05, py - s * .2]], '#6d4636');
        [[.34, -.12, .5], [.27, -.4, .42], [.19, -.66, .36]].forEach(([a, b0, al], i) => {
          const b = py + b0 * s, pico = b - al * s, d = viento * (i + 1);
          g.beginPath(); g.moveTo(px + d, pico); g.lineTo(px + a * s, b); g.quadraticCurveTo(px, b + s * .14, px - a * s, b); g.closePath(); g.fillStyle = T.copa[i % 2]; g.fill();
          g.beginPath(); g.moveTo(px + d, pico); g.lineTo(px - a * s * .55, b - al * s * .38); g.quadraticCurveTo(px - s * .02, b - al * s * .3, px + a * s * .4, b - al * s * .5); g.closePath(); g.fillStyle = T.copa[2]; g.fill();
        });
        break;
      case 'seta':
        sombra(.16); this.poli([[px - s * .05, py], [px + s * .05, py], [px + s * .04, py - s * .17], [px - s * .04, py - s * .17]], '#fff1dc');
        g.beginPath(); g.ellipse(px, py - s * .15, s * .17, s * .17, 0, Math.PI, VUELTA); g.quadraticCurveTo(px, py - s * .08, px - s * .17, py - s * .15); g.fillStyle = '#d9422f'; g.fill();
        this.circ(px - s * .07, py - s * .21, s * .027, '#fff'); this.circ(px + s * .05, py - s * .25, s * .03, '#fff');
        break;
      case 'roca':
        sombra(.26); this.poli([[px - s * .25, py], [px - s * .2, py - s * .2], [px - s * .02, py - s * .3], [px + s * .2, py - s * .17], [px + s * .24, py + s * .02], [px, py + s * .09]], '#8f8aa6');
        this.poli([[px - s * .2, py - s * .2], [px - s * .02, py - s * .3], [px + s * .2, py - s * .17], [px + .01 * s, py - s * .09]], '#bdb8cf');
        break;
      case 'casa': this.casa(x, y, z, s, t); break;
      case 'molino': {
        sombra(.34); this.poli([[px - s * .24, py], [px, py + s * .1], [px + s * .24, py], [px + s * .15, py - s * .95], [px - s * .15, py - s * .95]], '#fff3e0');
        this.poli([[px + s * .02, py + s * .1], [px + s * .24, py], [px + s * .15, py - s * .95], [px + s * .02, py - s * .95]], '#ecd3bb');
        g.beginPath(); g.moveTo(px - s * .2, py - s * .93); g.lineTo(px, py - s * 1.25); g.lineTo(px + s * .2, py - s * .93); g.quadraticCurveTo(px, py - s * .84, px - s * .2, py - s * .93); g.fillStyle = '#d9422f'; g.fill();
        this.poli([[px - s * .13, py + s * .04], [px - s * .02, py + s * .09], [px - s * .02, py - s * .16], [px - s * .13, py - s * .2]], '#a8623f');
        const cx = px - s * .04, cy = py - s * .88;
        for (let i = 0; i < 4; i++) { g.save(); g.translate(cx, cy); g.rotate((quieto() ? .4 : t * .7) + i * VUELTA / 4); g.fillStyle = '#7a4a35'; g.fillRect(-s * .015, 0, s * .03, s * .55); g.fillStyle = '#fff'; g.fillRect(s * .015, s * .12, s * .12, s * .42); g.fillStyle = '#f7b7a3'; g.fillRect(s * .015, s * .26, s * .12, s * .05); g.fillRect(s * .015, s * .4, s * .12, s * .05); g.restore(); }
        this.circ(cx, cy, s * .05, '#7a4a35');
        break;
      }
      case 'faro': {
        sombra(.36);
        for (let i = 0; i < 5; i++) { const a = .25 - i * .025, b = py - i * s * .3; g.beginPath(); g.moveTo(px - a * s, b); g.quadraticCurveTo(px, b + s * .16, px + a * s, b); g.lineTo(px + (a - .025) * s, b - s * .3); g.lineTo(px - (a - .025) * s, b - s * .3); g.closePath(); g.fillStyle = i % 2 ? '#fff' : '#d9422f'; g.fill(); }
        const l = py - s * 1.62, luz = g.createRadialGradient(px, l, 0, px, l, s * .9);
        luz.addColorStop(0, 'rgba(255,225,130,.75)'); luz.addColorStop(1, 'rgba(255,225,130,0)'); this.circ(px, l, s * .9, luz);
        g.fillStyle = '#ffdf7a'; g.fillRect(px - s * .1, l - s * .1, s * .2, s * .24); this.poli([[px - s * .17, l - s * .09], [px, l - s * .32], [px + s * .17, l - s * .09]], '#3b2340');
        break;
      }
      case 'meta': {
        this.elip(px, py, s * .27, s * .135, '#fff'); this.elip(px, py, s * .21, s * .105, '#3b2340');
        const bx = px + s * .2, by = py - s * .06, f = quieto() ? 0 : Math.sin(t * 3) * s * .04;
        g.fillStyle = '#fff'; g.fillRect(bx, by - s * .98, s * .045, s);
        g.beginPath(); g.moveTo(bx + s * .04, by - s * .97); g.quadraticCurveTo(bx + s * .25, by - s * 1.04 + f, bx + s * .5, by - s * .8 + f); g.quadraticCurveTo(bx + s * .25, by - s * .74 + f, bx + s * .04, by - s * .6); g.fillStyle = '#d9422f'; g.fill();
        break;
      }
      case 'estrella': {
        const c = py - s * .34 + (quieto() ? 0 : Math.sin(t * 2.4 + x) * s * .04);
        this.elip(px, py, s * .13, s * .065, 'rgba(50,25,70,.22)');
        g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .1 : .21, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(px + Math.cos(a) * r * s, c + Math.sin(a) * r * s); } g.closePath();
        g.lineJoin = 'round'; g.lineWidth = s * .07; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#ffbf2b'; g.fill();
      }
    }
  }

  private casa(x: number, y: number, z: number, s: number, t: number) {
    const a = .12, b = .88, h = .85, Q = (u: number, w: number, k: number) => this.punto(x + u, y + w, z + k), pared = '#ecd3bb', tejado = '#4a6fb5', canto = '#35538e';
    this.poli([Q(a, b, 0), Q(b, b, 0), Q(b, b, h), Q(a, b, h)], '#fff3e0'); this.poli([Q(b, a, 0), Q(b, b, 0), Q(b, b, h), Q(b, a, h)], pared); this.poli([Q(b, a, h), Q(b, b, h), Q(b, .5, h + .75)], pared);
    this.poli([Q(-.02, .98, h - .1), Q(1, .98, h - .1), Q(1, .5, h + .85), Q(-.02, .5, h + .85)], tejado);
    this.poli([Q(1, .5, h + .85), Q(1, .98, h - .1), Q(1, .9, h - .1), Q(1, .5, h + .68)], canto); this.poli([Q(1, .5, h + .85), Q(1, .02, h - .1), Q(1, .1, h - .1), Q(1, .5, h + .68)], canto);
    this.poli([Q(.38, b, 0), Q(.6, b, 0), Q(.6, b, .52), Q(.38, b, .52)], '#a8623f'); this.poli([Q(b, .38, .3), Q(b, .62, .3), Q(b, .62, .62), Q(b, .38, .62)], '#ffd566');
    const [cx, cy] = Q(.3, .5, h + .8);
    this.poli([[cx - s * .05, cy + s * .06], [cx + s * .05, cy + s * .1], [cx + s * .05, cy - s * .14], [cx - s * .05, cy - s * .14]], '#a8623f');
    for (let i = 0; i < 3; i++) { const f = ((quieto() ? .3 : t * .25) + i / 3) % 1; this.circ(cx + Math.sin(f * 5 + i) * s * .06 + f * s * .12, cy - s * (.2 + f * .6), s * (.05 + f * .07), `rgba(255,255,255,${.75 * (1 - f)})`); }
  }

  private bola(b: Bola, a: AspectoBola) {
    const g = this.g, s = altura(this.n, b.x, b.y), r = this.v.W * .27 * b.escala;
    if (s > VACIO && b.z >= s - .1) { const q = this.punto(b.x, b.y, s); this.elip(q[0] + r * .3, q[1] + r * .06, r * .95, r * .48, 'rgba(50,25,70,.3)'); }
    const [cx, suelo] = this.punto(b.x, b.y, b.z), cy = suelo - r * .92;
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, VUELTA); g.clip(); g.fillStyle = a.color; g.fillRect(cx - r, cy - r, r * 2, r * 2);
    for (const p of b.lunares) if (p[2] > -.15) { g.save(); g.translate(cx + p[0] * r, cy + p[1] * r); g.rotate(Math.atan2(p[1], p[0])); g.beginPath(); g.ellipse(0, 0, r * .3 * Math.sqrt(Math.max(.05, p[2] + .15)), r * .3, 0, 0, VUELTA); g.fillStyle = a.lunares; g.fill(); g.restore(); }
    const l = g.createRadialGradient(cx - r * .35, cy - r * .45, r * .1, cx, cy, r * 1.05);
    l.addColorStop(0, 'rgba(255,255,255,.5)'); l.addColorStop(.35, 'rgba(255,255,255,0)'); l.addColorStop(.7, 'rgba(60,15,60,.06)'); l.addColorStop(1, 'rgba(60,15,60,.5)');
    g.fillStyle = l; g.fillRect(cx - r, cy - r, r * 2, r * 2); g.restore();
    this.elip(cx - r * .36, cy - r * .48, r * .2, r * .13, 'rgba(255,255,255,.9)');
  }
}

/** Ajusta el canvas a su tamaño en pantalla, nítido hasta densidad 2. */
export function prepara(cv: HTMLCanvasElement, ancho: number, alto: number): CanvasRenderingContext2D {
  const d = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(ancho * d); cv.height = Math.round(alto * d);
  const g = cv.getContext('2d')!;
  g.setTransform(d, 0, 0, d, 0, 0);
  return g;
}
