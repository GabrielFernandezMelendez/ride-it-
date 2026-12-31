import { Cancion } from '../../dominio/ajustes';
import { Suceso } from '../../dominio/simulacion';

/** Todo lo que suena. */
export abstract class Altavoz {
  /** Cambia la música de fondo; con null, la para. */
  abstract musica(c: Cancion | null): void;
  abstract efecto(s: Suceso): void;
}
