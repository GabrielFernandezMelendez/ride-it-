import { AGUANTA, empujon, losaGastada, losaPuesta, PUENTE, racha, subida, VUELVE } from './mecanicas';
import { altura, Casilla, Cosa, esquinas, esSolido, Nivel, Punto, Terreno, VACIO } from './nivel';

export type Vector3 = [number, number, number];
export interface Bola { x: number; y: number; z: number; vx: number; vy: number; vz: number; escala: number; lunares: Vector3[]; }

const PASO = 1 / 120, EMPUJE = 5.4, FRENO = 1.7, GRAVEDAD = 11, RADIO = .24, BORDILLO = .34;
const AGARRE_HIELO = .42, FRENO_HIELO = .35, BOTE = 6.6, CAIDA_MAXIMA = 2.6;
export type Suceso = 'estrella' | 'caida' | 'bote' | 'boton' | 'meta';

export function lunaresIniciales(): Vector3[] {
  const c = Math.cos(.6), s = Math.sin(.6);
  return ([[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]] as Vector3[]).map(p => {
    const q = [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
    return [q[0], q[1] * c - q[2] * s, q[1] * s + q[2] * c];
  });
}
/** Hace rodar el dibujo de la bola según lo que ha avanzado, visto desde la cámara isométrica. */
export function rueda(lunares: Vector3[], dx: number, dy: number): Vector3[] {
  const sx = (dx - dy) * .707, sy = (dx + dy) * .5, l = Math.hypot(sx, sy);
  if (l < 1e-5) return lunares;
  const a = l / .3, kx = -sy / l, ky = sx / l, c = Math.cos(a), s = Math.sin(a);
  return lunares.map(p => { const d = (kx * p[0] + ky * p[1]) * (1 - c); return [p[0] * c + ky * p[2] * s + kx * d, p[1] * c - kx * p[2] * s + ky * d, p[2] * c + (kx * p[1] - ky * p[0]) * s]; });
}

/** Una partida: física de la bola a paso fijo, sin saber nada de la pantalla. */
export class Simulacion {
  readonly bola: Bola = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, escala: 1, lunares: lunaresIniciales() };
  readonly cosas: Cosa[];
  /** Inclinación suavizada, en ejes de pantalla. */
  inclinacion: [number, number] = [0, 0];
  empezada = false;
  terminada = false;
  caidas = 0;
  /** El mapa tal como está ahora: baldosas caídas, ascensores a media altura, losas que faltan. */
  readonly terreno: Terreno;
  /** Lo que ha pasado desde la última vez que se vació. */
  readonly sucesos: Suceso[] = [];
  private pasos = 0;
  private tics = 0;
  private readonly rotas = new Map<string, number>();
  private readonly plataformas = new Map<string, Casilla>();
  private pulsado = -9;
  private suelo = 0;
  private resto = 0;
  private seguro: Punto;
  private readonly solidos: Cosa[];
  private readonly estrellasDelMapa: Cosa[];

  constructor(readonly nivel: Nivel) {
    this.cosas = nivel.cosas.map(c => ({ ...c }));
    this.solidos = this.cosas.filter(c => esSolido(c.tipo));
    this.estrellasDelMapa = this.cosas.filter(c => c.tipo === 'estrella');
    this.seguro = nivel.inicio;
    this.terreno = { celdas: nivel.celdas, cosas: this.cosas, tema: nivel.tema, fija: nivel.casilla, casilla: (x, y) => this.casilla(x, y), viva: (x, y) => this.viva(x, y) };
    this.coloca();
  }

  /** Segundos desde que se abrió el mapa: marca el compás de todo lo que se mueve. */
  get t() { return this.tics * PASO; }
  get ms() { return Math.round(this.pasos * PASO * 1000); }
  get cogidas() { return this.estrellasDelMapa.filter(e => e.cogida).length; }
  get enTiempo() { return this.ms <= this.nivel.objetivoMs; }
  /** Las del mapa y, al llegar a la meta, la del tiempo. */
  get estrellas() { return this.cogidas + (this.terminada && this.enTiempo ? 1 : 0); }

  /** Avanza `dt` segundos con la inclinación pedida (de -1 a 1 en horizontal y vertical de la pantalla). */
  avanza(dt: number, ix: number, iy: number) {
    const m = Math.hypot(ix, iy);
    if (m > 1) { ix /= m; iy /= m; }
    if (m > .15) this.empezada = true;
    this.inclinacion = [this.inclinacion[0] + (ix - this.inclinacion[0]) * .15, this.inclinacion[1] + (iy - this.inclinacion[1]) * .15];
    this.resto = Math.min(.1, this.resto + dt);
    while (this.resto >= PASO) { this.resto -= PASO; this.paso(ix, iy); }
  }

  private casilla(x: number, y: number): Casilla | null {
    const c = this.nivel.casilla(x, y);
    switch (c?.k) {
      case 'c': return this.t - (this.rotas.get(x + ',' + y) ?? 1e9) > AGUANTA ? null : c;
      case 'x': return losaPuesta(c, this.t) ? c : null;
      case 'y': return this.t - this.pulsado < PUENTE ? c : null;
      case 'e': {
        const k = x + ',' + y, p = this.plataformas.get(k) ?? { ...c };
        p.h = c.h + subida(c, this.t); this.plataformas.set(k, p);
        return p;
      }
    }
    return c;
  }
  private viva(x: number, y: number): number {
    const c = this.nivel.casilla(x, y);
    switch (c?.k) {
      case 'c': return this.rotas.has(x + ',' + y) ? 1 : 0;
      case 's': return Math.floor(this.seguro[0]) === x && Math.floor(this.seguro[1]) === y ? 1 : 0;
      case 'v': return racha(c, this.t);
      case 'x': return Math.max(0, losaGastada(c, this.t) - .75) * 4;
      case 'u': return this.t - this.pulsado < PUENTE ? 1 : 0;
      case 'y': return Math.max(0, this.t - this.pulsado - PUENTE + 1);
    }
    return 0;
  }

  private coloca() {
    const [x, y] = this.seguro;
    Object.assign(this.bola, { x, y, z: (this.suelo = altura(this.nivel, x, y)) + .8, vx: 0, vy: 0, vz: 0, escala: 1 });
  }
  private cae() { this.caidas++; this.sucesos.push('caida'); this.rotas.clear(); this.pulsado = -9; this.coloca(); }

  private paso(ix: number, iy: number) {
    const b = this.bola, n = this.terreno, meta = this.nivel.meta;
    this.tics++;
    if (this.terminada) {
      b.escala = Math.max(.01, b.escala - PASO * 3); b.x += (meta.x + .5 - b.x) * .08; b.y += (meta.y + .5 - b.y) * .08;
      return;
    }
    if (this.empezada) this.pasos++;
    const s = altura(n, b.x, b.y), enSuelo = b.z <= s + .03, x0 = b.x, y0 = b.y;
    let ax = (ix * .5 + iy) * EMPUJE, ay = (-ix * .5 + iy) * EMPUJE;
    const l = Math.hypot(ax, ay);
    if (l > EMPUJE) { ax *= EMPUJE / l; ay *= EMPUJE / l; }
    const pisa = n.casilla(Math.floor(b.x), Math.floor(b.y));
    const hielo = enSuelo && pisa?.k === 'i';
    if (hielo) { ax *= AGARRE_HIELO; ay *= AGARRE_HIELO; }
    if (pisa && b.z < s + 1) { const e = empujon(pisa, this.t); if (enSuelo || pisa.k === 'v') { ax += e[0]; ay += e[1]; } }
    if (enSuelo && pisa) { const e = esquinas(pisa); ax -= (e[1] - e[0]) * 2.2; ay -= (e[3] - e[0]) * 2.2; }
    const f = Math.exp(-(hielo ? FRENO_HIELO : FRENO) * PASO);
    b.vx = (b.vx + ax * PASO) * f; b.vy = (b.vy + ay * PASO) * f;

    const choca = (x: number, y: number) => altura(n, x, y) > b.z + BORDILLO;
    let nx = b.x + b.vx * PASO, ny = b.y + b.vy * PASO;
    if (choca(nx + Math.sign(b.vx) * RADIO, b.y)) { b.vx *= -.35; nx = b.x; }
    if (choca(nx, ny + Math.sign(b.vy) * RADIO)) { b.vy *= -.35; ny = b.y; }
    b.x = nx; b.y = ny;
    for (const o of this.solidos) {
      const dx = b.x - o.x - .5, dy = b.y - o.y - .5, d = Math.hypot(dx, dy) || .01, r = RADIO + (o.tipo === 'casa' ? .42 : .2);
      if (d >= r || Math.abs(b.z - altura(n, o.x + .5, o.y + .5)) > .9) continue;
      const ux = dx / d, uy = dy / d, v = b.vx * ux + b.vy * uy;
      b.x += ux * (r - d); b.y += uy * (r - d);
      if (v < 0) { b.vx -= 1.4 * v * ux; b.vy -= 1.4 * v * uy; }
    }

    const s2 = altura(n, b.x, b.y), sigueElSuelo = enSuelo && s - s2 < .05 && s2 > VACIO;
    // Muy por debajo de una casilla no hay suelo que valga: una losa que reaparece no rescata a la bola
    if ((b.z > s2 + .005 && !sigueElSuelo) || s2 - b.z > .7) {
      b.vz -= GRAVEDAD * PASO; b.z += b.vz * PASO;
      if (b.z < s2 && s2 - b.z < .7) { b.z = s2; b.vz = b.vz < -2 ? -b.vz * .28 : 0; }
    } else { b.z = s2; b.vz = 0; }
    b.lunares = rueda(b.lunares, b.x - x0, b.y - y0);

    const cx = Math.floor(b.x), cy = Math.floor(b.y), c = n.casilla(cx, cy), apoyada = c !== null && b.z <= s2 + .03;
    if (apoyada) this.suelo = s2;
    if ((apoyada && c.k === 'w') || b.z < this.suelo - CAIDA_MAXIMA) return this.cae();
    if (apoyada) this.pisa(c, cx, cy);
    for (const [k, t] of this.rotas) if (this.t - t > VUELVE) this.rotas.delete(k);
    for (const e of this.estrellasDelMapa) if (!e.cogida && Math.hypot(b.x - e.x - .5, b.y - e.y - .5) < .5 && Math.abs(b.z - altura(n, e.x + .5, e.y + .5)) < .7) { e.cogida = true; this.sucesos.push('estrella'); }
    if (apoyada && Math.hypot(b.x - meta.x - .5, b.y - meta.y - .5) < .3) { this.terminada = true; this.sucesos.push('meta'); }
  }

  private pisa(c: Casilla, x: number, y: number) {
    const b = this.bola, k = x + ',' + y;
    switch (c.k) {
      // Las rampas y los discos son el punto al que se vuelve tras una caída
      case 'N': this.seguro = [x + .5, y + 1.4]; break;
      case 'W': this.seguro = [x + 1.4, y + .5]; break;
      case 's': this.seguro = [x + .5, y + .5]; break;
      case 'c': if (!this.rotas.has(k)) this.rotas.set(k, this.t); break;
      case 't': if (Math.hypot(b.x - x - .5, b.y - y - .5) < .36) { b.vz = BOTE; b.z += .04; this.sucesos.push('bote'); } break;
      case 'u': if (this.t - this.pulsado > .5) this.sucesos.push('boton'); this.pulsado = this.t; break;
    }
  }
}
