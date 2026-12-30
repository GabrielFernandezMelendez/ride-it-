import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-estrella', changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg aria-hidden="true" [attr.width]="lado()" [attr.height]="lado()" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.9z" [attr.fill]="llena() ? '#ffc02e' : '#ffffff'" [attr.stroke]="borde()" stroke-width="1.6" stroke-linejoin="round" /></svg>`,
  styles: ':host { display: grid; flex: none; }',
})
export class Estrella {
  readonly llena = input(true);
  readonly lado = input(22);
  readonly borde = input('#3b2340');
}
