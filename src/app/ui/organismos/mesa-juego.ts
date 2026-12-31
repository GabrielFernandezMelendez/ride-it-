import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProgresoService } from '../../aplicacion/progreso.service';
import { SonidoService } from '../../aplicacion/sonido.service';
import { Nivel, NombreTema } from '../../dominio/nivel';
import { Resultado } from '../../dominio/progreso';
import { TEMAS } from '../../infraestructura/render/temas';
import { Icono } from '../atomos/icono';
import { Marcador } from '../moleculas/marcador';
import { LienzoPartida, Marcha } from './lienzo-partida';
import { ResultadoPartida } from './resultado-partida';

const PARADA: Marcha = { ms: 0, estrellas: 0, empezada: false };

/** Pantalla de juego común a los niveles y al mapa del día. Los botones del final los pone cada página. */
@Component({
  selector: 'app-mesa-juego', imports: [RouterLink, Icono, Marcador, LienzoPartida, ResultadoPartida], changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.background]': 'fondo()', '[style.color]': 'estilo().oscuro ? "#fff" : "var(--tinta)"' },
  template: `<app-lienzo-partida [nivel]="nivel()" [aspecto]="progreso.bola()" (marcha)="marcha.set($event)" (terminada)="acaba($event)" (suceso)="sonido.efecto($event)" />
    <div class="arriba barra"><a class="redondo" [routerLink]="volver()" aria-label="Salir"><app-icono nombre="atras" /></a><div><h1>{{ titulo() }}</h1><p>{{ lugar() }}</p></div><button type="button" class="redondo" (click)="repite()" aria-label="Empezar de nuevo"><app-icono nombre="repetir" /></button></div>
    <div class="marcador"><app-marcador [ms]="marcha().ms" [estrellas]="marcha().estrellas" [objetivoMs]="nivel().objetivoMs" /></div>
    <button type="button" class="redondo sonido" (click)="sonido.alterna()" [attr.aria-label]="sonido.encendido() ? 'Quitar el sonido' : 'Poner el sonido'"><app-icono [nombre]="sonido.encendido() ? 'sonido' : 'silencio'" /></button>
    @if (!marcha().empezada) { @if (aviso(); as a) {<div class="abajo novedad"><b class="rotulo">{{ a.titulo }}</b>{{ a.texto }}</div>} @else {<div class="abajo ayuda"><span><app-icono nombre="arrastrar" [lado]="28" />Arrastra para inclinar</span></div>} }
    @if (resultado(); as r) {<app-resultado [resultado]="r" [mejorMs]="mejorMs() ?? r.ms" [detalle]="titulo() + ' completado'" [objetivoMs]="nivel().objetivoMs" [tema]="tema()" [aspecto]="progreso.bola()"><ng-content /></app-resultado>}`,
  styles: `:host { position: absolute; inset: 0; overflow: hidden; } .barra { display: flex; justify-content: space-between; align-items: center; text-align: center; pointer-events: none; } .barra > a, .barra > button { pointer-events: auto; } h1 { font-size: 25px; } .barra p { font-size: 15px; }
    .marcador { position: absolute; left: 0; right: 0; top: calc(84px + env(safe-area-inset-top)); display: flex; justify-content: center; pointer-events: none; } .sonido { position: absolute; right: 20px; bottom: calc(28px + env(safe-area-inset-bottom)); } .novedad { right: 82px; padding: 14px 20px 16px 22px; border-radius: 26px; background: #fff; color: var(--tinta); pointer-events: none; } .novedad b { display: block; font-size: 21px; } .ayuda { right: 82px; display: flex; pointer-events: none; } .ayuda span { display: flex; align-items: center; gap: 12px; padding: 12px 20px 12px 16px; border-radius: 26px; background: #fff; color: var(--tinta); }`,
})
export class MesaJuego {
  protected readonly sonido = inject(SonidoService);
  protected readonly progreso = inject(ProgresoService);
  readonly nivel = input.required<Nivel>();
  readonly tema = input.required<NombreTema>();
  readonly titulo = input.required<string>();
  readonly lugar = input.required<string>();
  readonly volver = input.required<string>();
  /** Lo que conviene saber antes de empezar. */
  readonly aviso = input<{ titulo: string; texto: string }>();
  readonly mejorMs = input<number>();
  readonly terminada = output<Resultado>();
  protected readonly marcha = signal(PARADA);
  protected readonly resultado = signal<Resultado | null>(null);
  protected readonly estilo = computed(() => TEMAS[this.tema()]);
  protected readonly fondo = computed(() => `radial-gradient(circle at 50% 52%, ${this.estilo().halo} 0 min(70vw, 336px), ${this.estilo().cielo} calc(min(70vw, 336px) + 1px))`);
  private readonly lienzo = viewChild.required(LienzoPartida);

  constructor() { effect(() => { this.nivel(); this.resultado.set(null); this.marcha.set(PARADA); }); }
  repite() { this.resultado.set(null); this.marcha.set(PARADA); this.lienzo().reinicia(); }
  protected acaba(r: Resultado) { this.terminada.emit(r); this.resultado.set(r); }
}
