import { Injectable } from '@angular/core';
import { Altavoz } from '../../aplicacion/puertos/altavoz';
import { Cancion } from '../../dominio/ajustes';
import { Suceso } from '../../dominio/simulacion';
import { PARTITURAS, PASOS } from './partituras';

const hz = (nota: number) => 440 * 2 ** ((nota - 69) / 12);
/** Notas, separación entre ellas, duración y volumen. */
const EFECTOS: Record<Suceso, [number[], number, number, number]> = {
  estrella: [[84, 88, 91], .07, .5, .2], meta: [[72, 76, 79, 84, 88], .1, .9, .22], caida: [[62, 57], .12, .4, .2], bote: [[67, 79], .05, .25, .18], boton: [[74, 74], .08, .2, .16],
};

/** Música y efectos sintetizados con Web Audio: no hay archivos que descargar. */
@Injectable()
export class AltavozWeb extends Altavoz {
  private ctx?: AudioContext;
  private quiere: Cancion | null = null;
  private suena: { cancion: Cancion; salida: GainNode; reloj: ReturnType<typeof setInterval> } | null = null;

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
    clearInterval(s.reloj); s.salida.gain.setTargetAtTime(0, this.ctx.currentTime, .1); setTimeout(() => s.salida.disconnect(), 700); this.suena = null;
  }

  private empieza(ctx: AudioContext, cancion: Cancion) {
    const p = PARTITURAS[cancion], paso = 60 / p.bpm / 4, salida = ctx.createGain(), eco = ctx.createDelay(1), vuelve = ctx.createGain(), mezcla = ctx.createBiquadFilter();
    salida.gain.value = .5; mezcla.type = 'lowpass'; mezcla.frequency.value = 4200; eco.delayTime.value = paso * 3; vuelve.gain.value = .25;
    mezcla.connect(salida); mezcla.connect(eco); eco.connect(vuelve).connect(eco); vuelve.connect(salida); salida.connect(ctx.destination);
    let i = 0, t = ctx.currentTime + .08;
    // Se programan las notas un poco por delante para que un tirón no corte la música
    const llena = () => {
      if (t < ctx.currentTime) t = ctx.currentTime + .05;
      for (; t < ctx.currentTime + .4; i++, t += paso) {
        const n = i % PASOS, q = n % 16, acorde = p.acordes[Math.floor(n / 16)], melodia = p.melodia[n];
        if (p.ritmo.includes(q)) acorde.slice(1).forEach((m, k) => this.nota(mezcla, m, t + k * .014, .8, .07, 'triangle', [2, .25]));
        if (q === 0 || q === 10) this.nota(mezcla, acorde[0] - 12, t, .9, .22, 'sine', [2, .2]);
        // Cada cuatro vueltas la melodía respira
        if (melodia && !(Math.floor(i / PASOS) % 4 === 3 && n % 32 > 20)) this.nota(mezcla, melodia, t, p.dura, .15, 'sine', p.armonico);
        if (q % 4 === 2) this.golpe(ctx, mezcla, t);
      }
    };
    llena(); this.suena = { cancion, salida, reloj: setInterval(llena, 100) };
  }

  private nota(salida: AudioNode, nota: number, t: number, dura: number, volumen: number, tipo: OscillatorType, armonico: [number, number]) {
    for (const [k, v] of [[1, 1], armonico]) {
      const o = this.ctx!.createOscillator(), g = this.ctx!.createGain();
      o.type = tipo; o.frequency.value = hz(nota) * k;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volumen * v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dura * (k > 1 ? .4 : 1));
      o.connect(g).connect(salida); o.start(t); o.stop(t + dura + .05);
    }
  }
  private golpe(ctx: AudioContext, salida: AudioNode, t: number) {
    const b = ctx.createBuffer(1, 1800, ctx.sampleRate), d = b.getChannelData(0), n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    f.type = 'highpass'; f.frequency.value = 6000; g.gain.value = .05; n.buffer = b; n.connect(f).connect(g).connect(salida); n.start(t);
  }
}
