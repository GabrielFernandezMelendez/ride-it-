import { describe, expect, it } from 'vitest';
import { componTabla, limpiaApodo, Marca, porDelanteDe } from './clasificacion';
import { BOLA_INICIAL } from './bola';
import { diaDe, minutosHastaElCambio, tiempo } from './dia';
import { mapaDelDia, nivelDe, TOTAL_NIVELES } from './mundos';
import { Nivel } from './nivel';
import { abierto, mejor, nivelActual, progresoValido } from './progreso';
import { Simulacion } from './simulacion';

/** Jugador automático: sigue la ruta del nivel con las mismas entradas que un dedo. */
function juega(n: Nivel): Simulacion {
  const s = new Simulacion(n);
  let i = 0;
  for (let t = 0; t < 60 * 120 && !s.terminada; t++) {
    const b = s.bola, [X, Y] = n.ruta[Math.min(i, n.ruta.length - 1)], dx = X - b.x, dy = Y - b.y;
    if (Math.hypot(dx, dy) < .22 && i < n.ruta.length - 1) i++;
    let ux = dx * 1.3 - b.vx * .85, uy = dy * 1.3 - b.vy * .85;
    const l = Math.max(1, Math.hypot(ux, uy)); ux /= l; uy /= l;
    s.avanza(1 / 60, ux - uy, (ux + uy) * .5);
  }
  return s;
}

describe('Niveles', () => {
  it('los 60 se pueden terminar sin caerse', () => {
    const fallos = Array.from({ length: TOTAL_NIVELES }, (_, i) => i + 1).filter(n => { const s = juega(nivelDe(n)); return !s.terminada || s.caidas > 0; });
    expect(fallos).toEqual([]);
  }, 60000);
  it('el mapa del día de los próximos dos años se puede terminar', () => {
    const fallos = Array.from({ length: 730 }, (_, i) => new Date(Date.UTC(2026, 11, 30 + i)).toISOString().slice(0, 10)).filter(d => !juega(mapaDelDia(d).nivel).terminada);
    expect(fallos).toEqual([]);
  }, 120000);
  it('el mismo día da el mismo mapa y tres estrellas', () => {
    const [a, b] = [mapaDelDia('2026-12-31'), mapaDelDia('2026-12-31')];
    expect(a.nivel.cosas).toEqual(b.nivel.cosas);
    expect(a.nivel.cosas.filter(c => c.tipo === 'estrella')).toHaveLength(3);
  });
  it('el reloj no corre hasta que se mueve la bola', () => {
    const s = new Simulacion(nivelDe(1)); s.avanza(.05, 0, 0); expect(s.ms).toBe(0); s.avanza(.05, 1, 0); expect(s.ms).toBeGreaterThan(0);
  });
  it('al caer se vuelve a un sitio seguro y el reloj sigue', () => {
    const s = new Simulacion(nivelDe(1));
    for (let i = 0; i < 1200 && !s.caidas; i++) s.avanza(1 / 60, 0, -1);
    expect(s.caidas).toBe(1); expect(s.ms).toBeGreaterThan(0); expect([s.bola.x, s.bola.y]).toEqual([...s.nivel.inicio]);
  });
});

describe('Día y progreso', () => {
  it('cambia a medianoche en España, en invierno y en verano', () => {
    expect(diaDe(new Date('2026-12-30T22:59:00Z'))).toBe('2026-12-30'); expect(diaDe(new Date('2026-12-30T23:00:00Z'))).toBe('2026-12-31');
    expect(diaDe(new Date('2026-07-01T22:00:00Z'))).toBe('2026-07-02'); expect(minutosHastaElCambio(new Date('2026-12-30T18:24:00Z'))).toBe(276);
  });
  it('formatea tiempos y apodos', () => { expect(tiempo(33449)).toBe('0:33,4'); expect(tiempo(64200)).toBe('1:04,2'); expect(limpiaApodo('  <b>Ga   bri ')).toBe('bGa bri'); });
  it('abre los niveles en orden y guarda lo mejor', () => {
    const p = progresoValido({ niveles: { 1: { estrellas: 2, ms: 9000 } } }, 'Bola 1');
    expect(nivelActual(p)).toBe(2); expect(abierto(p, 3)).toBe(false); expect(mejor(p.niveles[1], { estrellas: 1, ms: 8000 })).toEqual({ estrellas: 2, ms: 8000 });
  });
  it('calcula a cuántos ganas', () => { expect(porDelanteDe(212, 3918)).toBe(94); expect(porDelanteDe(1, 1)).toBe(0); });
  it('la tabla enseña a los primeros y a mis vecinos', () => {
    const m = (id: string, ms: number): Marca => ({ id, apodo: id, ms, bola: BOLA_INICIAL }), top = [1, 2, 3, 4, 5, 6, 7, 8].map(i => m('t' + i, i * 1000));
    const lejos = componTabla(top, [m('a', 19000), m('b', 20000)], m('yo', 21000), [m('c', 21000), m('d', 22000)], 50);
    expect(lejos.primeros).toHaveLength(4); expect(lejos.cercanos.map(f => [f.id, f.puesto])).toEqual([['a', 48], ['b', 49], ['yo', 50], ['c', 50], ['d', 52]]);
    const cerca = componTabla([m('t1', 1000), m('yo', 1500)], [], m('yo', 1500), [], 2);
    expect(cerca.primeros.map(f => [f.puesto, f.mia])).toEqual([[1, false], [2, true]]); expect(cerca.cercanos).toEqual([]);
  });
});
