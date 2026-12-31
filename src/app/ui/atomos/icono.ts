import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const TRAZOS = {
  atras: 'M14.5 5l-7 7 7 7',
  repetir: 'M5 12a7 7 0 1 0 2.3-5.2M5 4v4.500h4.500',
  jugar: 'M8 5.500v13l11-6.500z',
  nota: 'M9 18V5l10-2v13M9 18a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0z',
  silencio: 'M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5',
  sonido: 'M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11',
  arrastrar: 'M12 3v4M12 17v4M3 12h4M17 12h4M9.500 5.500L12 3l2.500 2.500M9.500 18.500L12 21l2.500-2.500M5.500 9.500L3 12l2.500 2.500M18.500 9.500L21 12l-2.500 2.500',
};
@Component({
  selector: 'app-icono', changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg aria-hidden="true" [attr.width]="lado()" [attr.height]="lado()" viewBox="0 0 24 24" [attr.fill]="nombre() === 'jugar' ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="trazo()" /></svg>`,
  styles: ':host { display: grid; }',
})
export class Icono {
  readonly nombre = input.required<keyof typeof TRAZOS>();
  readonly lado = input(22);
  protected readonly trazo = computed(() => TRAZOS[this.nombre()]);
}
