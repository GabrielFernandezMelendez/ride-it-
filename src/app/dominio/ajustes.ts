export const CANCIONES = [
  { id: 'musgo', nombre: 'Musgo', detalle: 'Piano suave, con mucho espacio' },
  { id: 'invernadero', nombre: 'Invernadero', detalle: 'Vals de sintetizador cálido' },
] as const;
export type Cancion = (typeof CANCIONES)[number]['id'];
export interface Ajustes { cancion: Cancion | null; sonido: boolean; }
export const AJUSTES_INICIALES: Ajustes = { cancion: 'musgo', sonido: true };

export function ajustesValidos(a: Partial<Ajustes> | undefined): Ajustes {
  return { cancion: a?.cancion === null ? null : CANCIONES.find(c => c.id === a?.cancion)?.id ?? AJUSTES_INICIALES.cancion, sonido: a?.sonido ?? true };
}
