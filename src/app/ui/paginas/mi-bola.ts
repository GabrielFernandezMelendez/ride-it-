import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ProgresoService } from '../../aplicacion/progreso.service';
import { COLORES, LUNARES } from '../../dominio/bola';
import { MAX_APODO } from '../../dominio/clasificacion';
import { pistaDePrueba } from '../../dominio/escenas';
import { Cabecera } from '../moleculas/cabecera';
import { SelectorTono } from '../moleculas/selector-tono';
import { LienzoEscena } from '../organismos/lienzo-escena';

@Component({
  selector: 'app-mi-bola', imports: [Cabecera, SelectorTono, LienzoEscena], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-cabecera titulo="Mi bola" detalle="Así te verán los demás" /><app-lienzo-escena [nivel]="pista" [aspecto]="progreso.bola()" [pasea]="true" [circuito]="true" />
    <section><app-selector-tono titulo="Color" grupo="color" [tonos]="colores" [valor]="progreso.bola().color" (valorChange)="progreso.pinta({ color: $event })" />
      <app-selector-tono titulo="Lunares" grupo="lunares" [tonos]="lunares" [valor]="progreso.bola().lunares" (valorChange)="progreso.pinta({ lunares: $event })" />
      <label class="rotulo" for="apodo">Apodo en la tabla</label><input #a id="apodo" autocomplete="nickname" [maxLength]="max" [value]="progreso.apodo()" (change)="progreso.renombra(a.value); a.value = progreso.apodo()" (keydown.enter)="a.blur()" /></section>`,
  styles: `:host { display: flex !important; flex-direction: column; background: radial-gradient(circle at 50% 28%, #a9dde1 0 min(46vw, 220px), #8fd0d6 calc(min(46vw, 220px) + 1px)); } app-cabecera { padding: calc(20px + env(safe-area-inset-top)) 20px 0; } app-lienzo-escena { flex: 1; min-height: 120px; }
    section { display: flex; flex-direction: column; gap: 12px; padding: 20px 24px calc(28px + env(safe-area-inset-bottom)); border-radius: 36px 36px 0 0; background: #fff; } label { font-size: 19px; margin-bottom: -4px; } input { height: 52px; padding: 0 18px; border: 2px solid #c9bfcd; border-radius: 18px; background: #fff; font-size: 18px; }`,
})
export class MiBola {
  protected readonly progreso = inject(ProgresoService);
  protected readonly pista = pistaDePrueba();
  protected readonly colores = COLORES;
  protected readonly lunares = LUNARES;
  protected readonly max = MAX_APODO;
}
