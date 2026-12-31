import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AspectoBola } from '../../dominio/bola';
import { tiempo } from '../../dominio/dia';
import { podio } from '../../dominio/escenas';
import { NombreTema } from '../../dominio/nivel';
import { Resultado } from '../../dominio/progreso';
import { Estrella } from '../atomos/estrella';
import { LienzoEscena } from './lienzo-escena';

@Component({
  selector: 'app-resultado', imports: [Estrella, LienzoEscena], changeDetection: ChangeDetectionStrategy.OnPush, host: { role: 'dialog', 'aria-label': 'Resultado' },
  template: `<h2>¡A la meta!</h2><p>{{ consejo() || detalle() }}</p>
    <div class="estrellas" [attr.aria-label]="resultado().estrellas + ' de 3 estrellas'">@for (i of [1, 2, 3]; track i) {<app-estrella [llena]="resultado().estrellas >= i" [lado]="i === 2 ? 92 : 72" />}</div>
    <app-lienzo-escena [nivel]="rincon()" [aspecto]="aspecto()" />
    <div class="datos"><div><b class="rotulo">{{ reloj() }}</b>Tu tiempo</div><div><b class="rotulo">{{ mejor() }}</b>Tu mejor tiempo</div></div><ng-content />`,
  styles: `:host { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 12px; padding: calc(30px + env(safe-area-inset-top)) 22px calc(28px + env(safe-area-inset-bottom)); text-align: center; color: var(--tinta); background: repeating-conic-gradient(from 0deg at 50% 47%, #f59a7c 0 15deg, #f8ae93 15deg 30deg); animation: entra .3s ease-out; }
    h2 { font-size: 46px; font-weight: 900; } p { font-size: 18px; margin-top: -8px; } .estrellas { display: flex; justify-content: center; align-items: flex-end; gap: 6px; } .estrellas > :nth-child(1) { rotate: -10deg; } .estrellas > :nth-child(2) { margin-bottom: 10px; } .estrellas > :nth-child(3) { rotate: 10deg; }
    app-lienzo-escena { flex: 1; } .datos { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 15px; } .datos div { padding: 12px 8px 10px; border-radius: 22px; background: #fff; } b { display: block; font-size: 27px; }
    @keyframes entra { from { transform: translateY(40px); opacity: 0; } }`,
})
export class ResultadoPartida {
  readonly resultado = input.required<Resultado>();
  readonly mejorMs = input.required<number>();
  readonly detalle = input.required<string>();
  readonly objetivoMs = input(0);
  readonly tema = input.required<NombreTema>();
  readonly aspecto = input.required<AspectoBola>();
  protected readonly consejo = computed(() => this.resultado().ms > this.objetivoMs() ? `Baja de ${tiempo(this.objetivoMs()).slice(0, -2)} para ganar otra estrella` : '');
  protected readonly rincon = computed(() => podio(this.tema()));
  protected readonly reloj = computed(() => tiempo(this.resultado().ms));
  protected readonly mejor = computed(() => tiempo(this.mejorMs()));
}
