import { AspectoBola } from '../../dominio/bola';
import { altura, Casilla, Cosa, esquinas, esRampa, Terreno, VACIO } from '../../dominio/nivel';
import { Bola } from '../../dominio/simulacion';
import { TEMAS } from './temas';

type P2 = [number, number];
/** Tamaño de casilla y posición en pantalla del vértice (0,0). */
export interface Vista { W: number; ox: number; oy: number; }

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
      const tapa = this.n.casilla(c[0], c[1])!.h > bola.z + .3 || this.porCelda.get(c[0] + ',' + c[1])?.some(o => o.tipo !== 'meta');
      if (d <= d0 || (d <= d0 + 2 && !tapa)) una(c); else delante.push(c);
    }
    this.bola(bola, aspecto);
    delante.forEach(una);
  }

  private celda(x: number, y: number, t: number) {
    const g = this.g, { W } = this.v, n = this.n, c = n.casilla(x, y)!, T = TEMAS[n.tema(x, y)], e = esquinas(c), r = azar(x, y);
    const A = this.punto(x, y, e[0]), B = this.punto(x + 1, y, e[1]), C = this.punto(x + 1, y + 1, e[2]), D = this.punto(x, y + 1, e[3]);
    this.cara(c, n.casilla(x, y + 1), D, C, e[3], e[2], T.izquierda, x, y + 1, x + 1, y + 1, false, r);
    this.cara(c, n.casilla(x + 1, y), B, C, e[1], e[2], T.derecha, x + 1, y, x + 1, y + 1, true, r);
    const par = (x + y) % 2 !== 0, tapa = c.k === 'w' ? T.agua : c.k === 'b' ? '#b9773f' : c.k === 'g' ? (par ? T.hierba : T.hierba2) : (par ? T.camino : T.camino2);
    this.poli([A, B, C, D], tapa);
    g.strokeStyle = tapa; g.lineWidth = .8; g.stroke();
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

  private cara(c: Casilla, vec: Casilla | null, p: P2, q: P2, zp: number, zq: number, color: string, xp: number, yp: number, xq: number, yq: number, derecha: boolean, r: number) {
    const e = vec && esquinas(vec), H = this.v.W * ALTO, g = this.g;
    const bp = e ? e[0] : -1 - .55 * r, bq = e ? e[derecha ? 3 : 1] : bp - .25 * azar(yp, xp);
    if (zp <= bp + .001 && zq <= bq + .001) return;
    this.poli([p, q, this.punto(xq, yq, Math.min(bq, zq)), this.punto(xp, yp, Math.min(bp, zp))], color);
    if (c.k === 'w' || (zp - bp <= .3 && zq - bq <= .3)) return;
    // Borde ondulado que cuelga
    const T = TEMAS[this.n.tema(Math.floor(Math.min(xp, xq)), Math.floor(Math.min(yp, yq)) - (derecha ? 0 : 1))], k = 4;
    const X = (a: number) => p[0] + (q[0] - p[0]) * a, Y = (a: number) => p[1] + (q[1] - p[1]) * a + H * .16;
    g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(X(1), Y(1));
    for (let i = k; i > 0; i--) { const f = i / k, f2 = (i - 1) / k, m = (f + f2) / 2; g.quadraticCurveTo(X(m), Y(m) + H * (.12 + .16 * azar(xp * 7 + i, yp * 3)), X(f2), Y(f2)); }
    g.closePath(); g.fillStyle = c.k === 'g' ? T.canto : T.camino2; g.fill();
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
