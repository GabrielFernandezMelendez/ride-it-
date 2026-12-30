import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, input, model, output, signal, viewChild, viewChildren } from '@angular/core';
import { AspectoBola } from '../../dominio/bola';
import { MUNDOS, TOTAL_NIVELES } from '../../dominio/mundos';
import { Resultado } from '../../dominio/progreso';
import { ALTO_MUNDO, dibujaFranja, franja, nodo } from '../../infraestructura/render/mundo';
import { BolaDibujo } from '../atomos/bola';
import { Estrella } from '../atomos/estrella';

/** Camino vertical con todos los niveles. Cada mundo se pinta al acercarse a la pantalla. */
@Component({
  selector: 'app-mapa-niveles', imports: [BolaDibujo, Estrella], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #rollo class="rollo" (scroll)="mira()"><div [style.height.px]="alto">
    @for (f of franjas; track $index) {<canvas #cv aria-hidden="true" [style.top.px]="f.arriba" [style.height.px]="f.alto"></canvas>}
    @if (ancho()) { @for (n of nodos(); track n.numero) {
      <button type="button" [class]="n.estado" [class.elegido]="n.numero === elegido()" [style.left.px]="n.x" [style.top.px]="n.y" (click)="elegido.set(n.numero)" [attr.aria-label]="n.voz">{{ n.numero }}
        @if (n.resultado; as r) {<span class="estrellas">@for (i of [1, 2, 3]; track i) {<app-estrella [llena]="r.estrellas >= i" [lado]="22" />}</span>}</button> }
      @if (yo(); as y) {<div class="yo" [class.izquierda]="y.x > ancho() / 2" [style.left.px]="y.x" [style.top.px]="y.y"><app-bola [aspecto]="aspecto()" [lado]="42" /></div>} }
    </div></div>`,
  styles: `.rollo { position: absolute; inset: 0; overflow: hidden auto; scrollbar-width: none; background: #7cc056; } .rollo > div { position: relative; } canvas { position: absolute; left: 0; width: 100%; }
    button { position: absolute; width: 64px; height: 64px; margin: -34px 0 0 -32px; padding: 4px 0 0; border: 5px solid #a596ad; border-radius: 50%; background: #7d6a86; box-shadow: 0 6px 0 #54435e; color: #fff; font: 800 25px/1 var(--titulo); }
    .hecho { border-color: #ffd566; background: #fff; box-shadow: 0 6px 0 #b9742a; color: var(--tinta); } .actual { border-color: #fff; background: var(--rojo); box-shadow: 0 6px 0 var(--rojo-canto); }
    .elegido { outline: 4px solid var(--tinta); outline-offset: 2px; } .estrellas { position: absolute; left: 50%; top: 47px; display: flex; transform: translateX(-50%); }
    .yo { position: absolute; display: grid; place-items: center; width: 54px; height: 54px; margin: -30px 0 0 46px; border-radius: 50%; background: #fff; pointer-events: none; } .yo::after { content: ''; position: absolute; left: -9px; border: 10px solid transparent; border-right: 13px solid #fff; border-left: 0; } .yo.izquierda { margin-left: -100px; } .yo.izquierda::after { left: auto; right: -9px; rotate: 180deg; }`,
})
export class MapaNiveles {
  readonly resultados = input.required<Record<number, Resultado>>();
  readonly actual = input.required<number>();
  readonly aspecto = input.required<AspectoBola>();
  readonly elegido = model.required<number>();
  /** Nivel que queda en el centro de la pantalla al desplazarse. */
  readonly pasa = output<number>();
  protected readonly alto = ALTO_MUNDO;
  protected readonly franjas = MUNDOS.map((_, i) => franja(i));
  protected readonly ancho = signal(0);
  protected readonly nodos = computed(() => Array.from({ length: TOTAL_NIVELES }, (_, i) => {
    const numero = i + 1, resultado = this.resultados()[numero] as Resultado | undefined, estado = resultado ? 'hecho' : numero === this.actual() ? 'actual' : 'cerrado';
    return { numero, resultado, estado, ...nodo(numero, this.ancho()), voz: `Nivel ${numero}, ${resultado ? `completado con ${resultado.estrellas} estrellas` : estado === 'actual' ? 'siguiente' : 'cerrado'}` };
  }));
  protected readonly yo = computed(() => nodo(this.actual(), this.ancho()));
  private readonly rollo = viewChild.required<ElementRef<HTMLElement>>('rollo');
  private readonly lienzos = viewChildren<ElementRef<HTMLCanvasElement>>('cv');

  constructor() {
    const destruye = inject(DestroyRef);
    afterNextRender(() => {
      const r = this.rollo().nativeElement, cvs = this.lienzos().map(l => l.nativeElement), visibles = new Set<number>();
      const pinta = (i: number) => { if (cvs[i].dataset['ancho'] !== String(this.ancho()) && this.ancho()) { cvs[i].dataset['ancho'] = String(this.ancho()); dibujaFranja(cvs[i], i, this.ancho()); } };
      const cerca = new IntersectionObserver(es => es.forEach(e => { const i = cvs.indexOf(e.target as HTMLCanvasElement); if (e.isIntersecting) { visibles.add(i); pinta(i); } else visibles.delete(i); }), { root: r, rootMargin: '500px 0px' });
      const tam = new ResizeObserver(() => { const primera = !this.ancho(); this.ancho.set(r.clientWidth); if (primera) r.scrollTop = nodo(this.actual(), r.clientWidth).y - r.clientHeight * .52; visibles.forEach(pinta); this.mira(); });
      tam.observe(r); cvs.forEach(c => cerca.observe(c));
      destruye.onDestroy(() => { cerca.disconnect(); tam.disconnect(); });
    });
  }
  protected mira() {
    const r = this.rollo().nativeElement, y = r.scrollTop + r.clientHeight / 2, u = (nodo(1, 0).y - y) / (nodo(1, 0).y - nodo(2, 0).y) + 1;
    this.pasa.emit(Math.max(1, Math.min(TOTAL_NIVELES, Math.round(u))));
  }
}
