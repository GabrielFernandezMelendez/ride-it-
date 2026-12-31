export const CANCIONES = [
  { id: 'paseo', nombre: 'Paseo', detalle: 'Lenta, con kalimba y eco' },
  { id: 'merienda', nombre: 'Merienda', detalle: 'Más viva, con campanillas' },
] as const;
export type Cancion = (typeof CANCIONES)[number]['id'];
export interface Ajustes { cancion: Cancion | null; sonido: boolean; }
export const AJUSTES_INICIALES: Ajustes = { cancion: 'paseo', sonido: true };

export function ajustesValidos(a: Partial<Ajustes> | undefined): Ajustes {
  return { cancion: a?.cancion === null ? null : CANCIONES.find(c => c.id === a?.cancion)?.id ?? AJUSTES_INICIALES.cancion, sonido: a?.sonido ?? true };
}
