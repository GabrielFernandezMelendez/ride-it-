import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { Tono } from '../../dominio/bola';

@Component({
  selector: 'app-selector-tono', changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<h2 [id]="grupo()">{{ titulo() }}</h2>
    <div role="radiogroup" [attr.aria-labelledby]="grupo()">@for (t of tonos(); track t.valor) {
      <label [title]="t.nombre"><input type="radio" [name]="grupo()" [checked]="t.valor === valor()" (change)="valor.set(t.valor)" [attr.aria-label]="t.nombre" /><span [style.background]="t.valor"></span></label>
    }</div>`,
  styles: `h2 { font-size: 19px; margin-bottom: 8px; } div { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; justify-items: center; }
    label { position: relative; display: grid; place-items: center; width: 52px; height: 52px; cursor: pointer; } input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
    span { width: 40px; height: 40px; border-radius: 50%; box-shadow: inset 0 0 0 2px rgba(59, 35, 64, .22); pointer-events: none; transition: transform .15s; }
    input:checked + span { transform: scale(.86); outline: 4px solid var(--tinta); outline-offset: 4px; } input:focus-visible + span { outline: 4px solid #3f9fe0; outline-offset: 4px; }`,
})
export class SelectorTono {
  readonly titulo = input.required<string>();
  readonly grupo = input.required<string>();
  readonly tonos = input.required<readonly Tono[]>();
  readonly valor = model.required<string>();
}
