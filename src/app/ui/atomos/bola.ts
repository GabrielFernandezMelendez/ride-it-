import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AspectoBola } from '../../dominio/bola';

@Component({
  selector: 'app-bola', changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg aria-hidden="true" [attr.width]="lado()" [attr.height]="lado()" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" [attr.fill]="aspecto().color" />
    <g [attr.fill]="aspecto().lunares"><ellipse cx="26.500" cy="25" rx="5.700" ry="6.200" /><ellipse cx="9.500" cy="29.500" rx="4.300" ry="2.900" transform="rotate(35 9.500 29.500)" /><ellipse cx="28" cy="6.500" rx="4" ry="2.200" transform="rotate(25 28 6.500)" /></g>
    <ellipse cx="13" cy="11.500" rx="4.700" ry="3.200" fill="#fff" opacity=".92" /></svg>`,
  styles: ':host { display: grid; flex: none; }',
})
export class BolaDibujo {
  readonly aspecto = input.required<AspectoBola>();
  readonly lado = input(34);
}
