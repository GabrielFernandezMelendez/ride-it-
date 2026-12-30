import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, input, viewChild } from '@angular/core';
import { AspectoBola } from '../../dominio/bola';
import { altura, Nivel } from '../../dominio/nivel';
import { Bola, lunaresIniciales, rueda } from '../../dominio/simulacion';
import { encuadra, Pincel, prepara, quieto, Vista } from '../../infraestructura/render/pincel';

/** Un nivel de adorno. Con `pasea`, la bola recorre la ruta sin parar. */
@Component({
  selector: 'app-lienzo-escena', changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<canvas #cv aria-hidden="true"></canvas>', styles: ':host { display: block; min-height: 0; } canvas { width: 100%; height: 100%; }',
})
export class LienzoEscena {
  readonly nivel = input.required<Nivel>();
  readonly aspecto = input<AspectoBola | null>(null);
  readonly pasea = input(false);
  /** La ruta es un circuito cerrado: no hay meta en la que desaparecer. */
  readonly circuito = input(false);
  private readonly cv = viewChild.required<ElementRef<HTMLCanvasElement>>('cv');

  constructor() {
    const destruye = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.cv().nativeElement, t0 = performance.now(); let vivo = true, antes = t0, g: CanvasRenderingContext2D | null = null, ancho = 0, alto = 0, pincel: Pincel | null = null, dibujado: Nivel | null = null, vista: Vista, i = 1, pausa = 0;
      const b: Bola = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, escala: 1, lunares: lunaresIniciales() };
      const obs = new ResizeObserver(() => { ancho = el.clientWidth; alto = el.clientHeight; if (ancho && alto) { g = prepara(el, ancho, alto); dibujado = null; } });
      obs.observe(el);
      const cuadro = (a: number) => {
        if (!vivo) return;
        requestAnimationFrame(cuadro);
        const dt = Math.min(.04, (a - antes) / 1000), n = this.nivel(), aspecto = this.aspecto(); antes = a;
        if (!g) return;
        if (dibujado !== n) { vista = encuadra(n, ancho, alto, { arriba: 6, abajo: 6, lados: 10 }, 120); pincel = new Pincel(g, n, vista); if (!dibujado) { [b.x, b.y] = n.ruta[0]; i = 1; } dibujado = n; }
        if (this.pasea() && !quieto()) {
          if (i < n.ruta.length) {
            const [X, Y] = n.ruta[i], dx = X - b.x, dy = Y - b.y, l = Math.hypot(dx, dy), s = Math.min(l, 1.35 * dt);
            if (l < .03) i++; else { b.x += dx / l * s; b.y += dy / l * s; b.lunares = rueda(b.lunares, dx / l * s, dy / l * s); }
            b.escala = Math.min(1, b.escala + dt * 3);
          } else if (this.circuito()) i = 1;
          else { pausa += dt; b.escala = Math.max(.01, b.escala - dt * 3); if (pausa > 1.3) { pausa = 0; i = 1; [b.x, b.y] = n.ruta[0]; } }
        }
        b.z = altura(n, b.x, b.y);
        g.clearRect(0, 0, ancho, alto); pincel!.dibuja((a - t0) / 1000, aspecto ? b : undefined, aspecto ?? undefined);
      };
      requestAnimationFrame(cuadro);
      destruye.onDestroy(() => { vivo = false; obs.disconnect(); });
    });
  }
}
