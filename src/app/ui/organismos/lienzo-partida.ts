import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, input, output, viewChild } from '@angular/core';
import { AspectoBola } from '../../dominio/bola';
import { Nivel } from '../../dominio/nivel';
import { Resultado } from '../../dominio/progreso';
import { Simulacion, Suceso } from '../../dominio/simulacion';
import { encuadraPartida, enPantalla, Pincel, prepara, quieto, Vista } from '../../infraestructura/render/pincel';

export interface Marcha extends Resultado { empezada: boolean; }
const MARGEN = { arriba: 150, abajo: 110, lados: 12 };
const RECORRIDO = 58;
const TECLAS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };

/** Partida jugable: arrastrar en cualquier punto inclina el mapa. También con flechas o WASD. */
@Component({
  selector: 'app-lienzo-partida', changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas #cv tabindex="0" role="application" aria-label="Mapa del nivel. Arrastra o usa las flechas para rodar la bola hasta la bandera"
    (pointerdown)="toca($event)" (pointermove)="arrastra($event)" (pointerup)="suelta($event)" (pointercancel)="suelta($event)" (keydown)="tecla($event, true)" (keyup)="tecla($event, false)" (blur)="teclas.clear()" (contextmenu)="$event.preventDefault()"></canvas>`,
  styles: ':host { position: absolute; inset: 0; } canvas { width: 100%; height: 100%; touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; } canvas:focus-visible { outline: none; box-shadow: none; }',
})
export class LienzoPartida {
  readonly nivel = input.required<Nivel>();
  readonly aspecto = input.required<AspectoBola>();
  readonly marcha = output<Marcha>();
  readonly terminada = output<Resultado>();
  readonly suceso = output<Suceso>();
  protected readonly teclas = new Set<string>();
  private readonly cv = viewChild.required<ElementRef<HTMLCanvasElement>>('cv');
  private dedo: { id: number; x0: number; y0: number; x: number; y: number } | null = null;
  private sim: Simulacion | null = null;

  constructor() {
    const destruye = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.cv().nativeElement, t0 = performance.now(); let vivo = true, antes = t0, g: CanvasRenderingContext2D | null = null, ancho = 0, alto = 0, pincel: Pincel | null = null, de: Simulacion | null = null, aviso = 0, avisada = false, vista: Vista, sobra = 0, camara = 0;
      const obs = new ResizeObserver(() => { ancho = el.clientWidth; alto = el.clientHeight; if (ancho && alto) { g = prepara(el, ancho, alto); de = null; } });
      obs.observe(el); el.focus({ preventScroll: true });
      const cuadro = (a: number) => {
        if (!vivo) return;
        requestAnimationFrame(cuadro);
        const dt = Math.min(.05, (a - antes) / 1000), n = this.nivel(); antes = a;
        if (!g) return;
        if (this.sim?.nivel !== n) this.sim = new Simulacion(n);
        const s = this.sim;
        if (de !== s) { ({ vista, sobra } = encuadraPartida(n, ancho, alto, MARGEN)); camara = sobra; pincel = new Pincel(g, s.terreno, vista, s.cosas); de = s; avisada = s.terminada && avisada; aviso = 0; }
        s.avanza(dt, ...this.entrada());
        for (const x of s.sucesos.splice(0)) this.suceso.emit(x);
        // Si el mapa no cabe entero, la cámara acompaña a la bola
        const quiere = Math.max(-sobra, Math.min(sobra, (MARGEN.arriba + alto - MARGEN.abajo) / 2 - enPantalla(vista!, s.bola.x, s.bola.y, s.terreno.casilla(Math.floor(s.bola.x), Math.floor(s.bola.y))?.h ?? s.bola.z)));
        camara += (quiere - camara) * Math.min(1, dt * 4);
        aviso -= dt;
        if (aviso <= 0) { aviso = .1; this.marcha.emit({ ms: s.ms, estrellas: s.cogidas, empezada: s.empezada }); }
        if (s.terminada && s.bola.escala <= .02 && !avisada) { avisada = true; this.terminada.emit({ ms: s.ms, estrellas: s.estrellas }); }
        g.clearRect(0, 0, ancho, alto); g.save(); g.translate(0, camara);
        if (!quieto()) { g.translate(ancho / 2, alto / 2); g.rotate(s.inclinacion[0] * .035); g.scale(1, 1 + s.inclinacion[1] * .03); g.translate(-ancho / 2, -alto / 2); }
        pincel!.dibuja((a - t0) / 1000, s.bola, this.aspecto()); g.restore();
        if (this.dedo) this.mando(g, this.dedo);
      };
      requestAnimationFrame(cuadro);
      destruye.onDestroy(() => { vivo = false; obs.disconnect(); });
    });
  }

  reinicia() { this.sim = new Simulacion(this.nivel()); this.cv().nativeElement.focus({ preventScroll: true }); }

  protected toca(e: PointerEvent) { if (this.dedo) return; this.dedo = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; this.cv().nativeElement.setPointerCapture(e.pointerId); }
  protected arrastra(e: PointerEvent) { if (this.dedo?.id === e.pointerId) { this.dedo.x = e.clientX; this.dedo.y = e.clientY; } }
  protected suelta(e: PointerEvent) { if (this.dedo?.id === e.pointerId) this.dedo = null; }
  protected tecla(e: KeyboardEvent, baja: boolean) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!TECLAS[k]) return;
    e.preventDefault(); if (baja) this.teclas.add(k); else this.teclas.delete(k);
  }
  private entrada(): [number, number] {
    let x = 0, y = 0;
    if (this.dedo) { x = (this.dedo.x - this.dedo.x0) / RECORRIDO; y = (this.dedo.y - this.dedo.y0) / RECORRIDO; }
    for (const k of this.teclas) { x += TECLAS[k][0]; y += TECLAS[k][1]; }
    return [x, y];
  }
  private mando(g: CanvasRenderingContext2D, d: { x0: number; y0: number; x: number; y: number }) {
    const c = this.cv().nativeElement.getBoundingClientRect(), dx = d.x - d.x0, dy = d.y - d.y0, k = Math.min(1, RECORRIDO / (Math.hypot(dx, dy) || 1));
    g.beginPath(); g.arc(d.x0 - c.left, d.y0 - c.top, RECORRIDO, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.65)'; g.stroke();
    g.beginPath(); g.arc(d.x0 - c.left + dx * k, d.y0 - c.top + dy * k, 20, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill();
  }
}
