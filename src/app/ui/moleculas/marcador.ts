import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { tiempo } from '../../dominio/dia';
import { Estrella } from '../atomos/estrella';

@Component({
  selector: 'app-marcador', imports: [Estrella], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="rotulo">{{ reloj() }}</span><span class="estrellas"><app-estrella /> {{ estrellas() }} de 3</span>`,
  styles: `:host { display: flex; align-items: center; gap: 14px; height: 46px; padding: 0 18px; border-radius: 23px; background: #fff; color: var(--tinta); } .rotulo { font-size: 22px; min-width: 70px; padding-top: 4px; font-variant-numeric: tabular-nums; } .estrellas { display: flex; align-items: center; gap: 6px; font-size: 17px; font-weight: 800; }`,
})
export class Marcador {
  readonly ms = input.required<number>();
  readonly estrellas = input.required<number>();
  protected readonly reloj = computed(() => tiempo(this.ms()));
}
