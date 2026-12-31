import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SonidoService } from '../../aplicacion/sonido.service';
import { CANCIONES } from '../../dominio/ajustes';
import { Cabecera } from '../moleculas/cabecera';

@Component({
  selector: 'app-sonido', imports: [Cabecera], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-cabecera titulo="Música y sonido" detalle="Toca una canción para escucharla" />
    <fieldset><legend class="rotulo">Música</legend>
      @for (c of canciones; track c.id) {<label><input type="radio" name="cancion" [checked]="sonido.encendido() && sonido.cancion() === c.id" (change)="sonido.elige(c.id)" /><span><b class="rotulo">{{ c.nombre }}</b>{{ c.detalle }}</span></label>}
      <label><input type="radio" name="cancion" [checked]="sonido.encendido() && sonido.cancion() === null" (change)="sonido.elige(null)" /><span><b class="rotulo">Sin música</b>Solo los efectos del juego</span></label>
      <label><input type="radio" name="cancion" [checked]="!sonido.encendido()" (change)="sonido.alterna()" /><span><b class="rotulo">En silencio</b>Ni música ni efectos</span></label>
    </fieldset><p>Si no oyes nada, sube el volumen y quita el modo silencio del móvil.</p>`,
  styles: `:host { display: flex !important; flex-direction: column; gap: 24px; padding: calc(20px + env(safe-area-inset-top)) 20px 28px; background: #ffcb5c; } fieldset { display: flex; flex-direction: column; gap: 12px; margin: 0; padding: 0; border: 0; } legend { margin-bottom: 12px; font-size: 21px; }
    label { display: flex; align-items: center; gap: 16px; min-height: 76px; padding: 12px 20px; border: 4px solid #fff; border-radius: 26px; background: #fff; cursor: pointer; } label:has(:checked) { border-color: var(--rojo); } label:has(:focus-visible) { outline: 3px solid var(--tinta); outline-offset: 3px; } b { display: block; font-size: 21px; } input { width: 24px; height: 24px; margin: 0; accent-color: var(--rojo); outline: none; } p { font-size: 15px; }`,
})
export class Sonido {
  protected readonly sonido = inject(SonidoService);
  protected readonly canciones = CANCIONES;
}
