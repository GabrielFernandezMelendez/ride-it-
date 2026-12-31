import { Instrumento, Partitura } from './partituras';

export const hz = (nota: number) => 440 * 2 ** ((nota - 69) / 12);
interface Evento { t: number; quien: Instrumento; nota: number; dura: number; fuerza: number; }
/** Cuánto va cada instrumento a la reverberación. */
const EN_SALA: Record<Instrumento, number> = { piano: .5, colchon: .6, solista: .35, arpegio: .3, bajo: .06, campana: .8 };

/** Toca una partitura en bucle sobre cualquier contexto de audio, en directo o para grabarla. */
export class Interprete {
  private readonly salida: GainNode;
  private readonly sala: ConvolverNode;
  private readonly eventos: Evento[] = [];
  private readonly largo: number;
  private siguiente = 0;
  private origen: number;
  private anterior = 0;

  constructor(private readonly ctx: BaseAudioContext, p: Partitura) {
    const pulso = 60 / p.bpm, compas = pulso * p.pulsos, limita = ctx.createDynamicsCompressor();
    let t0 = 0;
    for (const s of p.secciones) {
      for (const [quien, notas] of Object.entries(s.voces) as [Instrumento, NonNullable<typeof s.voces[Instrumento]>][])
        for (const [c, q, nota, dura, fuerza] of notas) this.eventos.push({ t: t0 + c * compas + q * pulso, quien, nota, dura: dura * pulso, fuerza });
      t0 += s.compases * compas;
    }
    this.eventos.sort((a, b) => a.t - b.t); this.largo = t0; this.origen = ctx.currentTime + .15;
    this.salida = ctx.createGain(); this.salida.gain.value = p.volumen;
    this.sala = ctx.createConvolver(); this.sala.buffer = this.eco(p.sala);
    limita.threshold.value = -16; limita.ratio.value = 3;
    this.sala.connect(this.salida); this.salida.connect(limita).connect(ctx.destination);
  }

  /** Programa todo lo que suena antes del instante `hasta`. */
  toca(hasta: number) {
    const ahora = this.ctx.currentTime;
    for (;;) {
      const e = this.eventos[this.siguiente], t = this.origen + e.t;
      if (t > hasta) return;
      // Tras un parón largo se sigue desde aquí, sin soltar de golpe lo atrasado
      if (t < ahora - .3) { this.origen += ahora - t; continue; }
      const mano = e.quien === 'piano' ? Math.random() * .025 : 0;
      this.voz(e, Math.max(ahora, t) + mano);
      if (++this.siguiente === this.eventos.length) { this.siguiente = 0; this.origen += this.largo; }
    }
  }

  calla() {
    this.salida.gain.setTargetAtTime(0, this.ctx.currentTime, .25);
    setTimeout(() => this.salida.disconnect(), 1500);
  }

  private voz({ quien, nota, dura, fuerza }: Evento, t: number) {
    const f = hz(nota);
    switch (quien) {
      case 'piano': {
        // Piano con fieltro: pocos armónicos, los agudos se apagan antes
        const largo = Math.min(6, 1.6 + dura * .8) * (nota > 70 ? .8 : 1), suma = this.filtro(quien, 700 + fuerza * 2600);
        [[1, .34, 1], [2, .13, .6], [3, .05, .4], [4.02, .02, .25]].forEach(([k, v, d]) => this.onda(suma, 'sine', f * k, t, .006, largo * d, v * fuerza, (Math.random() - .5) * 5));
        this.onda(suma, 'triangle', f * .5, t, .004, .07, .05 * fuerza);
        break;
      }
      case 'colchon': {
        const suma = this.filtro(quien, 750);
        for (const d of [-7, 6]) this.sostenida(suma, 'sawtooth', f, t, dura, 1.4, 1.8, .022 * fuerza, d);
        break;
      }
      case 'solista': {
        const suma = this.filtro(quien, 500, 3), corte = suma.frequency;
        corte.setValueAtTime(500, t); corte.linearRampToValueAtTime(1500 + fuerza * 900, t + .12); corte.setTargetAtTime(900, t + .15, .5);
        const o = this.sostenida(suma, 'sawtooth', f, t, dura * .94, .05, .22, .11 * fuerza, 0), u = this.sostenida(suma, 'triangle', f, t, dura * .94, .05, .22, .16 * fuerza, 4);
        // Se desliza desde la nota anterior y vibra cuando ya se ha asentado
        const desde = this.anterior || f, tiembla = this.ctx.createOscillator(), cuanto = this.ctx.createGain();
        for (const x of [o, u]) { x.frequency.setValueAtTime(desde, t); x.frequency.setTargetAtTime(f, t, .035); cuanto.connect(x.detune); }
        tiembla.frequency.value = 5.2; cuanto.gain.setValueAtTime(0, t); cuanto.gain.linearRampToValueAtTime(11, t + .7); tiembla.connect(cuanto); tiembla.start(t); tiembla.stop(t + dura + .5);
        this.anterior = f;
        break;
      }
      case 'arpegio': {
        const suma = this.filtro(quien, 1300, 1);
        this.onda(suma, 'square', f, t, .008, .42, .1 * fuerza); this.onda(suma, 'triangle', f, t, .008, .5, .22 * fuerza);
        break;
      }
      case 'bajo': this.sostenida(this.filtro(quien, 420), 'triangle', f, t, dura * .8, .02, .25, .19 * fuerza, 0); break;
      case 'campana': { const suma = this.filtro(quien, 5000); this.onda(suma, 'sine', f, t, .004, 2.2, .13 * fuerza); this.onda(suma, 'sine', f * 2.76, t, .003, .5, .03 * fuerza); }
    }
  }

  /** Filtro de una voz, conectado a la mezcla y a la sala. */
  private filtro(quien: Instrumento, corte: number, q = .5): BiquadFilterNode {
    const n = this.ctx.createBiquadFilter(), envio = this.ctx.createGain();
    n.type = 'lowpass'; n.frequency.value = corte; n.Q.value = q; envio.gain.value = EN_SALA[quien];
    n.connect(this.salida); n.connect(envio).connect(this.sala);
    return n;
  }
  /** Nota que se apaga sola. */
  private onda(salida: AudioNode, tipo: OscillatorType, f: number, t: number, ataque: number, cae: number, volumen: number, desafina = 0) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = tipo; o.frequency.value = f; o.detune.value = desafina;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volumen, t + ataque); g.gain.exponentialRampToValueAtTime(volumen * .001, t + ataque + cae);
    o.connect(g).connect(salida); o.start(t); o.stop(t + ataque + cae + .02);
  }
  /** Nota que se mantiene mientras dura. */
  private sostenida(salida: AudioNode, tipo: OscillatorType, f: number, t: number, dura: number, ataque: number, suelta: number, volumen: number, desafina: number): OscillatorNode {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(), fin = t + Math.max(dura, ataque);
    o.type = tipo; o.frequency.value = f; o.detune.value = desafina;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volumen, t + ataque); g.gain.setValueAtTime(volumen, fin); g.gain.linearRampToValueAtTime(0, fin + suelta);
    o.connect(g).connect(salida); o.start(t); o.stop(fin + suelta + .05);
    return o;
  }
  /** Reverberación: ruido que se apaga y pierde brillo. */
  private eco(segundos: number): AudioBuffer {
    const n = Math.floor(this.ctx.sampleRate * segundos), b = this.ctx.createBuffer(2, n, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const a = i / n; y += ((Math.random() * 2 - 1) - y) * (.5 - .42 * a); d[i] = y * (1 - a) ** 3; } }
    return b;
  }
}
