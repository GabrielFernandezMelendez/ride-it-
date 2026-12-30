import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FilaTabla } from '../../dominio/clasificacion';
import { tiempo } from '../../dominio/dia';
import { BolaDibujo } from '../atomos/bola';

@Component({
  selector: 'app-fila-tabla', imports: [BolaDibujo], changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.mia]': 'fila().mia', '[class.podio]': 'fila().puesto < 4' },
  template: `<span class="rotulo">{{ fila().puesto }}</span><app-bola [aspecto]="fila().bola" /><span class="apodo">{{ fila().mia ? fila().apodo + ' (tú)' : fila().apodo }}</span><span class="ms">{{ reloj() }}</span>`,
  styles: `:host { display: flex; align-items: center; gap: 12px; min-height: 54px; padding: 0 18px 0 12px; border-radius: 20px; background: #4b4580; color: #fff; font-size: 17px; font-weight: 800; }
    :host(.podio) { background: #fff; color: var(--tinta); } :host(.mia) { background: var(--sol); color: var(--tinta); }
    .rotulo { min-width: 48px; text-align: center; font-size: 20px; padding-top: 4px; } .apodo { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .ms { font-variant-numeric: tabular-nums; }`,
})
export class FilaTablaDia {
  readonly fila = input.required<FilaTabla>();
  protected readonly reloj = computed(() => tiempo(this.fila().ms));
}
