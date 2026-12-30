import { azarDe, semillaDe } from './azar';
import { generaNivel } from './generador';
import { Nivel, NombreTema } from './nivel';

export interface Mundo { nombre: string; tema: NombreTema; }
export const MUNDOS: readonly Mundo[] = [
  { nombre: 'Pradera del molino', tema: 'pradera' },
  { nombre: 'Bosque de otoño', tema: 'otono' },
  { nombre: 'Cumbres nevadas', tema: 'nieve' },
  { nombre: 'Costa del faro', tema: 'costa' },
  { nombre: 'Jardín de cerezos', tema: 'cerezos' },
  { nombre: 'Noche de luciérnagas', tema: 'noche' },
];
export const POR_MUNDO = 10;
export const TOTAL_NIVELES = MUNDOS.length * POR_MUNDO;
export const mundoDe = (numero: number) => Math.min(MUNDOS.length - 1, Math.floor((numero - 1) / POR_MUNDO));

/** El nivel N es siempre el mismo. Cambiar la semilla cambia los mapas de todos los jugadores. */
export function nivelDe(numero: number): Nivel {
  return generaNivel(semillaDe('rodabola-nivel-' + numero), Math.min(1, (numero - 1) / 45), MUNDOS[mundoDe(numero)].tema);
}

const LUGARES: Record<NombreTema, string[]> = {
  pradera: ['La loma del molino', 'El prado de las setas', 'La colina verde'],
  otono: ['La senda dorada', 'El bosque de cobre', 'El valle rojizo'],
  nieve: ['El paso nevado', 'La ladera blanca', 'El refugio de invierno'],
  costa: ['El faro del cabo', 'La cala tranquila', 'La duna larga'],
  cerezos: ['El jardín rosa', 'La terraza de cerezos', 'El puente en flor'],
  noche: ['La vereda de luna', 'El bosque dormido', 'La colina estrellada'],
};

export interface MapaDelDia { dia: string; nombre: string; tema: NombreTema; nivel: Nivel; }
/** Un único mapa por fecha, igual para todos. */
export function mapaDelDia(dia: string): MapaDelDia {
  const r = azarDe(semillaDe('dia-' + dia)), jornada = Math.floor(Date.parse(dia + 'T00:00:00Z') / 864e5), tema = MUNDOS[jornada % MUNDOS.length].tema;
  return { dia, tema, nombre: LUGARES[tema][Math.floor(r() * 3)], nivel: generaNivel(semillaDe('rodabola-dia-' + dia), .55 + r() * .25, tema) };
}
