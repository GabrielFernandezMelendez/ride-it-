import { Progreso } from '../../dominio/progreso';

export abstract class AlmacenPartida {
  abstract lee(): Partial<Progreso> | null;
  abstract guarda(p: Progreso): void;
}
