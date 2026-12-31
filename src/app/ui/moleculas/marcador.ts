import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { tiempo } from '../../dominio/dia';
import { Estrella } from '../atomos/estrella';

@Component({
  selector: 'app-marcador', imports: [Estrella], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="rotulo">{{ reloj() }}</span><span class="estrellas"><app-estrella /> {{ estrellas() }} de 2</span>@if (objetivoMs()) {<span class="meta" [class.tarde]="ms() > objetivoMs()"><app-estrella [llena]="ms() <= objetivoMs()" /> antes de {{ limite() }}</span>}`,
  styles: `:host { display: flex; align-items: center; gap: 12px; height: 46px; padding: 0 18px; border-radius: 23px; background: #fff; color: var(--tinta); } .rotulo { font-size: 22px; min-width: 70px; padding-top: 4px; font-variant-numeric: tabular-nums; } .estrellas, .meta { white-space: nowrap; } .meta { display: flex; align-items: center; gap: 5px; font-size: 15px; } .tarde { opacity: .6; text-decoration: line-through; } .estrellas { display: flex; align-items: center; gap: 6px; font-size: 17px; font-weight: 800; }`,
})
export class Marcador {
  readonly ms = input.required<number>();
  readonly estrellas = input.required<number>();
  readonly objetivoMs = input(0);
  /** Sin décimas: siempre son segundos enteros. */
  protected readonly limite = computed(() => tiempo(this.objetivoMs()).slice(0, -2));
  protected readonly reloj = computed(() => tiempo(this.ms()));
}
