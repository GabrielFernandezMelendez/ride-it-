import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DiaService } from '../../aplicacion/dia.service';
import { ProgresoService } from '../../aplicacion/progreso.service';
import { tiempo } from '../../dominio/dia';
import { islaPortada } from '../../dominio/escenas';
import { TOTAL_NIVELES } from '../../dominio/mundos';
import { BolaDibujo } from '../atomos/bola';
import { Estrella } from '../atomos/estrella';
import { Icono } from '../atomos/icono';
import { Logo } from '../atomos/logo';
import { LienzoEscena } from '../organismos/lienzo-escena';

@Component({
  selector: 'app-inicio', imports: [RouterLink, BolaDibujo, Estrella, Icono, Logo, LienzoEscena], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="tope"><span class="total"><app-estrella />{{ progreso.estrellas() }} </span><a class="redondo nota" routerLink="/sonido" aria-label="Música y sonido"><app-icono [nombre]="progreso.ajustes().sonido ? 'nota' : 'silencio'" /></a><a class="mia" routerLink="/mi-bola"><app-bola [aspecto]="progreso.bola()" [lado]="32" />Mi bola</a></div>
    <h1><app-logo [aspecto]="progreso.bola()" /></h1><p>Inclina el mapa y llévala a la meta</p>
    <app-lienzo-escena [nivel]="isla" [aspecto]="progreso.bola()" [pasea]="true" />
    <nav><a class="boton jugar" [routerLink]="['/nivel', progreso.nivelActual()]"><app-icono nombre="jugar" [lado]="28" />Jugar nivel {{ progreso.nivelActual() }}</a>
      <a class="tarjeta dia" routerLink="/dia"><b class="rotulo">Mapa del día</b>{{ hoy() }}</a><a class="tarjeta" routerLink="/niveles"><b class="rotulo">Niveles</b>{{ progreso.completados() }} de {{ total }} hechos</a></nav>`,
  styles: `:host { display: flex !important; flex-direction: column; padding: calc(20px + env(safe-area-inset-top)) 22px calc(28px + env(safe-area-inset-bottom)); text-align: center; background: radial-gradient(circle at 50% 46%, #ffe5a3 0 min(43vw, 200px), #ffd97f calc(min(43vw, 200px) + 1px) min(61vw, 285px), #ffcb5c calc(min(61vw, 285px) + 1px)); }
    .tope { display: flex; gap: 10px; } .total, .mia { display: flex; align-items: center; gap: 8px; height: 46px; padding: 0 16px 0 12px; border-radius: 23px; background: #fff; font-weight: 800; } .mia { padding-left: 8px; }
    h1 { margin: 12px auto 0; width: min(100%, 370px); } .nota { width: 46px; height: 46px; margin-left: auto; } p { font-size: 17px; } app-lienzo-escena { flex: 1; margin: 4px -22px; }
    nav { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 14px; } .jugar { grid-column: 1 / -1; min-height: 70px; font-size: 27px; } .tarjeta { padding: 16px 16px 12px; border-radius: 24px; background: #fff; box-shadow: 0 5px 0 #e0a02c; text-align: left; font-size: 14px; } .tarjeta b { display: block; font-size: clamp(16px, 4.8vw, 19px); white-space: nowrap; } .dia { background: var(--noche); box-shadow: 0 5px 0 #211e42; color: #fff; }`,
})
export class Inicio {
  protected readonly progreso = inject(ProgresoService);
  private readonly dia = inject(DiaService);
  protected readonly isla = islaPortada();
  protected readonly total = TOTAL_NIVELES;
  protected readonly hoy = computed(() => { const p = this.dia.clasificacion()?.puesto, r = this.dia.miResultado(); return r && p ? `Vas el ${p.toLocaleString('es-ES')}` : r ? `Tu tiempo: ${tiempo(r.ms)}` : 'Hoy sin jugar'; });
}
