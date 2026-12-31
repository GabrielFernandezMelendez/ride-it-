import { Injectable } from '@angular/core';
import { Altavoz } from '../../aplicacion/puertos/altavoz';
import { Cancion } from '../../dominio/ajustes';
import { Suceso } from '../../dominio/simulacion';
import { hz, Interprete } from './interprete';
import { PARTITURAS } from './partituras';

/** Notas, separación entre ellas, duración y volumen. */
const EFECTOS: Record<Suceso, [number[], number, number, number]> = {
  estrella: [[84, 88, 91], .07, .5, .2], meta: [[72, 76, 79, 84, 88], .1, .9, .22], caida: [[62, 57], .12, .4, .2], bote: [[67, 79], .05, .25, .18], boton: [[74, 74], .08, .2, .16],
};

/** Música y efectos sintetizados con Web Audio: no hay archivos que descargar. */
@Injectable()
export class AltavozWeb extends Altavoz {
  private ctx?: AudioContext;
  private quiere: Cancion | null = null;
  private suena: { cancion: Cancion; interprete: Interprete; reloj: ReturnType<typeof setInterval> } | null = null;

  constructor() {
    super();
    // El navegador no deja sonar nada hasta el primer toque
    const despierta = () => { try { this.ctx ??= new AudioContext(); void this.ctx.resume(); this.actualiza(); } catch { /* sin audio también se juega */ } };
    for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, despierta, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) void this.ctx?.suspend(); else void this.ctx?.resume(); });
  }

  override musica(c: Cancion | null) { this.quiere = c; this.actualiza(); }

  override efecto(s: Suceso) {
    if (this.ctx?.state !== 'running') return;
    const [notas, cada, dura, volumen] = EFECTOS[s];
    notas.forEach((n, i) => this.nota(this.ctx!.destination, n, this.ctx!.currentTime + i * cada, dura, volumen, 'sine', [2, .25]));
  }

  private actualiza() {
    if (!this.ctx || this.suena?.cancion === this.quiere) return;
    this.para();
    if (this.quiere) this.empieza(this.ctx, this.quiere);
  }

  private para() {
    const s = this.suena;
    if (!s || !this.ctx) return;
    clearInterval(s.reloj); s.interprete.calla(); this.suena = null;
  }

  private empieza(ctx: AudioContext, cancion: Cancion) {
    const interprete = new Interprete(ctx, PARTITURAS[cancion]), sigue = () => interprete.toca(ctx.currentTime + 1);
    sigue(); this.suena = { cancion, interprete, reloj: setInterval(sigue, 250) };
  }

  private nota(salida: AudioNode, nota: number, t: number, dura: number, volumen: number, tipo: OscillatorType, armonico: [number, number]) {
    for (const [k, v] of [[1, 1], armonico]) {
      const o = this.ctx!.createOscillator(), g = this.ctx!.createGain();
      o.type = tipo; o.frequency.value = hz(nota) * k;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volumen * v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dura * (k > 1 ? .4 : 1));
      o.connect(g).connect(salida); o.start(t); o.stop(t + dura + .05);
    }
  }
}
