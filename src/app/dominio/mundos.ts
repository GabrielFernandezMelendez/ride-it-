import { azarDe, semillaDe } from './azar';
import { generaMapaDelDia, generaNivel } from './generador';
import { Mecanica } from './mecanicas';
import { Nivel, NombreTema } from './nivel';

export interface Mundo { nombre: string; tema: NombreTema; }
export const MUNDOS: readonly Mundo[] = [
  { nombre: 'Pradera del molino', tema: 'pradera' },
  { nombre: 'Bosque de otoño', tema: 'otono' },
  { nombre: 'Costa del faro', tema: 'costa' },
  { nombre: 'Cumbres nevadas', tema: 'nieve' },
  { nombre: 'Jardín de cerezos', tema: 'cerezos' },
  { nombre: 'Noche de luciérnagas', tema: 'noche' },
  { nombre: 'Selva de las ruinas', tema: 'selva' },
  { nombre: 'Islas de nubes', tema: 'nubes' },
  { nombre: 'Fiesta de farolillos', tema: 'farolillos' },
  { nombre: 'Volcán dormido', tema: 'volcan' },
  { nombre: 'Ciudad de los relojes', tema: 'relojes' },
  { nombre: 'Cima de la aurora', tema: 'aurora' },
];
export const POR_MUNDO = 10;
export const TOTAL_NIVELES = MUNDOS.length * POR_MUNDO;
export const mundoDe = (numero: number) => Math.min(MUNDOS.length - 1, Math.floor((numero - 1) / POR_MUNDO));
/** Súbela siempre que cambien los mapas: los tiempos guardados con otra versión no son comparables. */
export const VERSION_MAPAS = 2;

/** El nivel N es siempre el mismo. Cambiar la semilla o el generador cambia los mapas de todos los jugadores. */
export function nivelDe(numero: number): Nivel {
  return generaNivel(semillaDe(`ride-it-${VERSION_MAPAS}-nivel-${numero}`), numero, TOTAL_NIVELES, MUNDOS[mundoDe(numero)].tema);
}

const LUGARES: Record<NombreTema, string[]> = {
  pradera: ['La loma del molino', 'El prado de las setas', 'La colina verde'],
  otono: ['La senda dorada', 'El bosque de cobre', 'El valle rojizo'],
  nieve: ['El paso nevado', 'La ladera blanca', 'El refugio de invierno'],
  costa: ['El faro del cabo', 'La cala tranquila', 'La duna larga'],
  cerezos: ['El jardín rosa', 'La terraza de cerezos', 'El puente en flor'],
  noche: ['La vereda de luna', 'El bosque dormido', 'La colina estrellada'],
  selva: ['El templo perdido', 'La senda de lianas', 'Las piedras verdes'],
  nubes: ['El camino de algodón', 'La isla flotante', 'El cielo abierto'],
  farolillos: ['La calle de papel', 'El puente de luces', 'La noche de fiesta'],
  volcan: ['La ladera de ceniza', 'El cráter templado', 'La roca roja'],
  relojes: ['La plaza del reloj', 'El tejado de cobre', 'La torre de las doce'],
  aurora: ['La cima callada', 'El paso de la aurora', 'La última cresta'],
};

export interface MapaDelDia { dia: string; nombre: string; tema: NombreTema; nivel: Nivel; mecanicas: Mecanica[]; }
/** Un único mapa por fecha, igual para todos. */
export function mapaDelDia(dia: string): MapaDelDia {
  const r = azarDe(semillaDe('dia-' + dia)), jornada = Math.floor(Date.parse(dia + 'T00:00:00Z') / 864e5), tema = MUNDOS[jornada % MUNDOS.length].tema;
  return { dia, tema, nombre: LUGARES[tema][Math.floor(r() * 3)], ...generaMapaDelDia(semillaDe(`ride-it-${VERSION_MAPAS}-dia-${dia}`), tema) };
}
