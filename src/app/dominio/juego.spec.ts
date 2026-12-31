import { describe, expect, it } from 'vitest';
import { componTabla, limpiaApodo, Marca, porDelanteDe } from './clasificacion';
import { BOLA_INICIAL } from './bola';
import { diaDe, minutosHastaElCambio, tiempo } from './dia';
import { Mecanica, MECANICAS } from './mecanicas';
import { mapaDelDia, nivelDe, TOTAL_NIVELES, VERSION_MAPAS } from './mundos';
import { Casilla, creaNivel, Nivel, Punto, Suelo } from './nivel';
import { pilota } from './piloto';
import { abierto, mejor, nivelActual, progresoValido } from './progreso';
import { Simulacion } from './simulacion';

const todos = Array.from({ length: TOTAL_NIVELES }, (_, i) => nivelDe(i + 1));
const suelos = (n: Nivel) => new Set(n.celdas.map(([x, y]) => n.casilla(x, y)!.k));
/** Nivel mínimo en línea recta hacia +x. */
function recta(ks: Suelo[], extra: Partial<Casilla> = {}): Nivel {
  const m = new Map(ks.map((k, i) => [i + ',0', { h: 1, k, ...(k === 'p' ? {} : extra) } as Casilla]));
  return creaNivel(m, [{ tipo: 'meta', x: ks.length - 1, y: 0 }], ks.map((_, i): Punto => [i + .5, .5]), 'pradera', 60000);
}
const avanza = (s: Simulacion, segundos: number, x = 0, y = 0) => { for (let t = 0; t < segundos; t += 1 / 60) s.avanza(1 / 60, x, y); };

describe('Niveles', () => {
  it('los 120 se pueden terminar sin caerse y dentro del tiempo de la estrella', () => {
    expect(todos.map((n, i) => { const s = pilota(n); return s && s.enTiempo ? 0 : i + 1; }).filter(Boolean)).toEqual([]);
  }, 60000);
  it('el mapa del día de los próximos dos años se puede terminar', () => {
    const fallos = Array.from({ length: 730 }, (_, i) => new Date(Date.UTC(2026, 11, 30 + i)).toISOString().slice(0, 10)).filter(d => !pilota(mapaDelDia(d).nivel));
    expect(fallos).toEqual([]);
  }, 120000);
  it('nunca pasan más de 20 niveles sin una mecánica nueva y las anteriores siguen saliendo', () => {
    const desde = [1, ...MECANICAS.map(m => m.desde), TOTAL_NIVELES + 1];
    expect(Math.max(...desde.slice(1).map((d, i) => d - desde[i]))).toBeLessThanOrEqual(20);
    const casilla: Partial<Record<Mecanica, Suelo>> = { cae: 'c', hielo: 'i', cinta: 'f', trampolin: 't', ascensor: 'e', viento: 'v', compas: 'x', boton: 'u' };
    for (const m of MECANICAS) {
      const k = casilla[m.id];
      if (!k) continue;
      const salen = todos.flatMap((n, i) => suelos(n).has(k) && !(k === 'c' && i + 1 < m.desde) ? [i + 1] : []);
      expect(salen[0], m.id).toBe(m.desde); expect(salen.at(-1), m.id).toBeGreaterThan(105);
    }
  });
  it('cada mapa tiene dos estrellas junto al camino', () => {
    for (const n of todos) {
      const e = n.cosas.filter(c => c.tipo === 'estrella'); expect(e).toHaveLength(2);
      for (const c of e) expect(n.casilla(c.x, c.y)).not.toBeNull();
    }
  });
  it('el mismo día da el mismo mapa ', () => {
    const [a, b] = [mapaDelDia('2026-12-31'), mapaDelDia('2026-12-31')];
    expect(a.nivel.cosas).toEqual(b.nivel.cosas);
    expect(a.nivel.objetivoMs).toBe(b.nivel.objetivoMs);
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

describe('Mecánicas', () => {
  it('la baldosa aguanta medio segundo y vuelve', () => {
    const s = new Simulacion(recta(['c', 'p', 'p'])); avanza(s, .8); expect(s.terreno.viva!(0, 0)).toBe(1); avanza(s, 2); expect(s.caidas).toBeGreaterThan(0);
  });
  it('en el hielo cuesta más frenar', () => {
    const rueda = (k: Suelo) => { const s = new Simulacion(recta(Array(30).fill(k))); avanza(s, 1); s.bola.vx = 2; const x = s.bola.x; avanza(s, 1); return s.bola.x - x; };
    expect(rueda('i')).toBeGreaterThan(rueda('p') * 1.5);
  });
  it('la cinta mueve la bola sola', () => { const s = new Simulacion(recta(Array(9).fill('f'), { d: [1, 0] })); avanza(s, 2); expect(s.bola.x).toBeGreaterThan(2); });
  it('el trampolín bota y el ascensor sube una altura', () => {
    const t = new Simulacion(recta(['t', 'p'])); let alto = 0; for (let i = 0; i < 90; i++) { t.avanza(1 / 60, 0, 0); if (t.sucesos.includes('bote')) alto = Math.max(alto, t.bola.z); } expect(alto).toBeGreaterThan(2.5);
    const e = new Simulacion(recta(['e', 'p'], { fase: 0 })); avanza(e, 1.2); expect(e.bola.z).toBeCloseTo(1, 1); avanza(e, 1.4); expect(e.bola.z).toBeCloseTo(2, 1); avanza(e, 1.7); expect(e.bola.z).toBeCloseTo(1, 1); expect(e.caidas).toBe(0);
  });
  it('la losa al compás desaparece y el puente solo sale con el botón', () => {
    const x = new Simulacion(recta(['p', 'x'], { fase: 0 })); expect(x.terreno.casilla(1, 0)).not.toBeNull(); avanza(x, 2.5); expect(x.terreno.casilla(1, 0)).toBeNull(); avanza(x, 1.3); expect(x.terreno.casilla(1, 0)).not.toBeNull();
    const u = new Simulacion(recta(['p', 'y'])); expect(u.terreno.casilla(1, 0)).toBeNull();
    const v = new Simulacion(recta(['u', 'y'])); avanza(v, .7); expect(v.terreno.casilla(1, 0)).not.toBeNull(); expect(v.sucesos).toContain('boton');
  });
  it('la tercera estrella es la del tiempo', () => {
    const s = pilota({ ...recta(['p', 'p', 'p', 'p']), objetivoMs: 60000 })!; expect(s.estrellas).toBe(1); expect(pilota({ ...recta(['p', 'p', 'p', 'p']), objetivoMs: 10 })!.estrellas).toBe(0);
  });
});

describe('Día y progreso', () => {
  it('cambia a medianoche en España, en invierno y en verano', () => {
    expect(diaDe(new Date('2026-12-30T22:59:00Z'))).toBe('2026-12-30'); expect(diaDe(new Date('2026-12-30T23:00:00Z'))).toBe('2026-12-31');
    expect(diaDe(new Date('2026-07-01T22:00:00Z'))).toBe('2026-07-02'); expect(minutosHastaElCambio(new Date('2026-12-30T18:24:00Z'))).toBe(276);
  });
  it('formatea tiempos y apodos', () => { expect(tiempo(33449)).toBe('0:33,4'); expect(tiempo(64200)).toBe('1:04,2'); expect(limpiaApodo('  <b>Ga   bri ')).toBe('bGa bri'); });
  it('abre los niveles en orden y guarda lo mejor', () => {
    const p = progresoValido({ mapas: VERSION_MAPAS, niveles: { 1: { estrellas: 2, ms: 9000 } } }, 'Bola 1');
    expect(nivelActual(p)).toBe(2); expect(abierto(p, 3)).toBe(false); expect(mejor(p.niveles[1], { estrellas: 1, ms: 8000 })).toEqual({ estrellas: 2, ms: 8000 });
  });
  it('al cambiar los mapas conserva niveles y estrellas, pero no los tiempos', () => {
    const p = progresoValido({ niveles: { 1: { estrellas: 3, ms: 9000 } }, dias: { '2026-12-31': { estrellas: 1, ms: 8000 } } }, 'Bola 1');
    expect(p.niveles[1]).toEqual({ estrellas: 3, ms: 0 }); expect(p.dias).toEqual({}); expect(mejor(p.niveles[1], { estrellas: 1, ms: 20000 })).toEqual({ estrellas: 3, ms: 20000 });
    expect(p.ajustes).toEqual({ cancion: 'musgo', sonido: true }); expect(progresoValido({ ajustes: { cancion: 'paseo' as never, sonido: true } }, 'x').ajustes.cancion).toBe('musgo'); expect(progresoValido({ ajustes: { cancion: null, sonido: false } }, 'x').ajustes).toEqual({ cancion: null, sonido: false });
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
