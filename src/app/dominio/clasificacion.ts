import { AspectoBola } from './bola';

export interface Marca { id: string; apodo: string; ms: number; bola: AspectoBola; }
export interface FilaTabla extends Marca { puesto: number; mia: boolean; }
/** `tramos[i]` = jugadores cuyo tiempo cae en [desde + i·ancho, desde + (i+1)·ancho). El último recoge también a los más lentos. */
export interface Reparto { desde: number; ancho: number; tramos: number[]; }
export interface Clasificacion { total: number; puesto: number | null; reparto: Reparto | null; primeros: FilaTabla[]; cercanos: FilaTabla[]; }

export const TRAMOS = 16;
export const MS_MINIMO = 3000;
export const MAX_APODO = 16;

export const limpiaApodo = (t: string) => t.replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, MAX_APODO);
/** Anchura de tramo redonda, según el mejor tiempo del día. */
export const anchoDeTramo = (mejor: number) => Math.max(1000, Math.ceil(mejor * 3 / TRAMOS / 1000) * 1000);
/** Porcentaje de jugadores a los que ganas, redondeado hacia abajo. */
export const porDelanteDe = (puesto: number, total: number) => total < 2 ? 0 : Math.floor((total - puesto) / (total - 1) * 100);

/** Puestos de una lista ordenada por tiempo; los empates comparten puesto. */
export const numera = (marcas: Marca[], miId: string | null, desde = 1): FilaTabla[] => marcas.map(m => ({ ...m, mia: m.id === miId, puesto: desde + marcas.filter(o => o.ms < m.ms).length }));

/** Los primeros y, si quedo más abajo, también los que tengo justo encima y debajo. */
export function componTabla(primeros: Marca[], antes: Marca[], mia: Marca | null, despues: Marca[], puesto: number | null): Pick<Clasificacion, 'primeros' | 'cercanos'> {
  if (!mia || !puesto || puesto <= 6) return { primeros: numera(primeros.slice(0, 8), mia?.id ?? null), cercanos: [] };
  const encima = antes.slice(-2);
  return { primeros: numera(primeros.slice(0, 4), mia.id), cercanos: [...encima.map((m, i) => ({ ...m, mia: false, puesto: puesto - encima.length + i })), ...numera([mia, ...despues.slice(0, 2)], mia.id, puesto)] };
}
