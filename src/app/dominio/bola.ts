export interface AspectoBola { color: string; lunares: string; }
export interface Tono { nombre: string; valor: string; }

export const COLORES: readonly Tono[] = [
  { nombre: 'Coral', valor: '#e04a33' }, { nombre: 'Naranja', valor: '#f28a1e' }, { nombre: 'Sol', valor: '#f7c325' }, { nombre: 'Hierba', valor: '#4fa84a' }, { nombre: 'Menta', valor: '#2fb39b' },
  { nombre: 'Cielo', valor: '#3f9fe0' }, { nombre: 'Marino', valor: '#3a55b8' }, { nombre: 'Uva', valor: '#8a55c9' }, { nombre: 'Chicle', valor: '#ee6fa5' }, { nombre: 'Noche', valor: '#43324f' },
];
export const LUNARES: readonly Tono[] = [
  { nombre: 'Crema', valor: '#ffe9c9' }, { nombre: 'Blanco', valor: '#ffffff' }, { nombre: 'Limón', valor: '#ffe14d' }, { nombre: 'Rosa', valor: '#ffb3cf' }, { nombre: 'Ciruela', valor: '#3b2340' },
];
export const BOLA_INICIAL: AspectoBola = { color: COLORES[0].valor, lunares: LUNARES[0].valor };
export const aspectoValido = (a: Partial<AspectoBola> | undefined): AspectoBola => ({
  color: COLORES.some(c => c.valor === a?.color) ? a!.color! : BOLA_INICIAL.color,
  lunares: LUNARES.some(c => c.valor === a?.lunares) ? a!.lunares! : BOLA_INICIAL.lunares,
});
