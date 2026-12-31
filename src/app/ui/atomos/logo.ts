import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AspectoBola } from '../../dominio/bola';

const LETRAS = [['R', 58, 0], ['i', 132, 1], ['d', 206, 2], ['e', 280, 3], ['I', 376, 4], ['t', 450, 5]] as const;

/** Cada letra es un escalón y la bola, con el aspecto del jugador, baja saltando. */
@Component({
  selector: 'app-logo', changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg role="img" aria-label="Ride It" viewBox="14 22 524 262">
    @for (l of letras; track l.x) {<g [attr.transform]="'translate(' + l.x + ' ' + l.y + ')'"><path d="M-36 0L0 18V48L-36 30z" fill="#e7cfa6" /><path d="M36 0L0 18V48L36 30z" fill="#d2b688" /><path d="M-36 0L0 18L36 0V5L0 23L-36 5z" fill="#ff9d5c" /><path d="M0-18L36 0L0 18L-36 0z" fill="#fff" />
      <text y="6" text-anchor="middle">{{ l.letra }}</text></g>}
    <path d="M462 92C474 70 494 76 502 112" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 12" />
    <g transform="translate(504 150)"><circle r="25" [attr.fill]="aspecto().color" /><g [attr.fill]="aspecto().lunares"><ellipse cx="8" cy="6.500" rx="7" ry="7.700" /><ellipse cx="-13" cy="12" rx="5.400" ry="3.600" transform="rotate(35 -13 12)" /><ellipse cx="10" cy="-17" rx="5" ry="2.800" transform="rotate(25 10 -17)" /></g><ellipse cx="-9" cy="-10.500" rx="5.900" ry="4" fill="#fff" /></g></svg>`,
  styles: `:host, svg { display: block; width: 100%; } text { font: 900 96px var(--titulo); fill: #fff; stroke: var(--tinta); stroke-width: 14px; paint-order: stroke; stroke-linejoin: round; }`,
})
export class Logo {
  readonly aspecto = input.required<AspectoBola>();
  protected readonly letras = LETRAS.map(([letra, x, i]) => ({ letra, x, y: 112 + i * 21 }));
}
