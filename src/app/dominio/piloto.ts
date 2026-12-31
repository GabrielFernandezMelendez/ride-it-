import { empujon, losaGastada, losaPuesta, subida } from './mecanicas';
import { Nivel, Punto } from './nivel';
import { Simulacion } from './simulacion';

const CUADRO = 1 / 60;

/**
 * Jugador automático: recorre la ruta con las mismas entradas que un dedo, a paso prudente y sin buscar estrellas.
 * Sirve para descartar mapas imposibles y para poner el tiempo objetivo. Devuelve null si se cae o no llega.
 */
export function pilota(n: Nivel, maximo = 120): Simulacion | null {
  const s = new Simulacion(n), b = s.bola, R = n.ruta;
  const celda = (i: number) => n.casilla(Math.floor(R[i][0]), Math.floor(R[i][1]));
  const rumbo = (i: number): Punto => [Math.sign(R[i + 1][0] - R[i][0]), Math.sign(R[i + 1][1] - R[i][1])];
  /** Última casilla a la que se puede ir de un tirón desde `i`. */
  const tiron = (i: number) => {
    const [dx, dy] = rumbo(i);
    let j = i + 1;
    while (j < R.length - 1) {
      const [ex, ey] = rumbo(j), k = celda(j)!.k, sig = celda(j + 1)!.k;
      if (ex !== dx || ey !== dy || k === 'e' || sig === 'e' || (sig === 'x' && k !== 'x')) break;
      j++;
    }
    return j;
  };
  let i = 0, fin = R.length > 1 ? tiron(0) : 0, lanzado = false;
  for (let t = 0; t < maximo; t += CUADRO) {
    const [X, Y] = R[fin], [dx, dy] = rumbo(i), aqui = celda(i)!, sig = celda(i + 1)!;
    let [tx, ty] = [X - b.x, Y - b.y], tope = false;
    if (Math.hypot(tx, ty) < .22 && fin < R.length - 1) { i = fin; fin = tiron(i); lanzado = false; s.avanza(CUADRO, 0, 0); if (s.caidas) return null; continue; }
    // Una vez que sale, no se arrepiente
    const espera: boolean = !lanzado && ((sig.k === 'e' && aqui.k !== 'e' && !(subida(sig, s.t) === 0 && subida(sig, s.t + .9) < .3)) || (aqui.k === 'e' && subida(aqui, s.t) < .97) || (sig.k === 'x' && aqui.k !== 'x' && !(losaPuesta(sig, s.t) && losaGastada(sig, s.t) < .15)));
    lanzado = !espera;
    if (espera) [tx, ty] = [R[i][0] - b.x, R[i][1] - b.y];
    else for (let j = i; j < fin; j++) {
      // Hasta pasar el hueco, a fondo
      const largo = Math.abs(R[j + 1][0] - R[j][0]) + Math.abs(R[j + 1][1] - R[j][1]);
      if (largo > 1.5 && (R[j + 1][0] - b.x) * dx + (R[j + 1][1] - b.y) * dy > .55) tope = true;
    }
    let ux = tx * 1.3 - b.vx * .85, uy = ty * 1.3 - b.vy * .85;
    if (tope) { if (dx) ux = dx * 1.6; else uy = dy * 1.6; }
    const pisa = s.terreno.casilla(Math.floor(b.x), Math.floor(b.y));
    if (pisa) { const [fx, fy] = empujon(pisa, s.t); ux -= fx / 5.4; uy -= fy / 5.4; }
    const l = Math.max(1, Math.hypot(ux, uy)); ux /= l; uy /= l;
    s.avanza(CUADRO, ux - uy, (ux + uy) * .5);
    if (s.caidas) return null;
    if (s.terminada) return s;
  }
  return null;
}
