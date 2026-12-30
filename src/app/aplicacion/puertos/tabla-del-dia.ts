import { Clasificacion, Marca } from '../../dominio/clasificacion';

export type MiMarca = Omit<Marca, 'id'>;
/** Tabla mundial del mapa del día. */
export abstract class TablaDelDia {
  /** Guarda mi mejor tiempo. Lanza un error si no hay conexión con el servidor. */
  abstract publica(dia: string, marca: MiMarca): Promise<void>;
  abstract consulta(dia: string, mia: MiMarca | null): Promise<Clasificacion>;
}
