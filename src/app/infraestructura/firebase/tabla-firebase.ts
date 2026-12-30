import { Injectable } from '@angular/core';
import type { User } from 'firebase/auth';
import type { Firestore, QueryConstraint } from 'firebase/firestore/lite';
import { MiMarca, TablaDelDia } from '../../aplicacion/puertos/tabla-del-dia';
import { aspectoValido } from '../../dominio/bola';
import { anchoDeTramo, Clasificacion, componTabla, limpiaApodo, Marca, Reparto, TRAMOS } from '../../dominio/clasificacion';

type Lite = typeof import('firebase/firestore/lite');
interface Conexion { f: Lite; db: Firestore; usuario: User; }

/**
 * Marcas en `dias/{dia}/marcas/{uid}`, con cuenta anónima.
 * La configuración la sirve Firebase Hosting en /__/firebase/init.json, así no hay claves en el repositorio.
 */
@Injectable()
export class TablaFirebase extends TablaDelDia {
  private conexion?: Promise<Conexion>;

  override async publica(dia: string, m: MiMarca) {
    const { f, db, usuario } = await this.conecta();
    await f.setDoc(f.doc(db, 'dias', dia, 'marcas', usuario.uid), { apodo: m.apodo, ms: m.ms, color: m.bola.color, lunares: m.bola.lunares, cuando: f.serverTimestamp() });
  }

  override async consulta(dia: string, mia: MiMarca | null): Promise<Clasificacion> {
    const { f, db, usuario } = await this.conecta(), marcas = f.collection(db, 'dias', dia, 'marcas');
    const cuenta = async (...q: QueryConstraint[]) => (await f.getCount(f.query(marcas, ...q))).data().count;
    const lista = async (...q: QueryConstraint[]) => (await f.getDocs(f.query(marcas, ...q))).docs.map(d => aMarca(d.id, d.data()));
    const [total, primeros, delante, antes, despues] = await Promise.all([
      cuenta(), lista(f.orderBy('ms'), f.limit(8)),
      mia ? cuenta(f.where('ms', '<', mia.ms)) : null,
      mia ? lista(f.where('ms', '<', mia.ms), f.orderBy('ms', 'desc'), f.limit(2)) : [],
      mia ? lista(f.where('ms', '>=', mia.ms), f.orderBy('ms'), f.limit(3)) : [],
    ]);
    const puesto = delante === null ? null : delante + 1, yo = mia && { ...mia, id: usuario.uid };
    let reparto: Reparto | null = null;
    if (primeros.length) {
      // Contar por tramos cuesta una lectura por tramo, haya los jugadores que haya
      const ancho = anchoDeTramo(primeros[0].ms), desde = Math.floor(primeros[0].ms / 1000) * 1000;
      const hasta = await Promise.all(Array.from({ length: TRAMOS - 1 }, (_, i) => cuenta(f.where('ms', '<', desde + ancho * (i + 1)))));
      reparto = { desde, ancho, tramos: [...hasta, Math.max(total, hasta.at(-1)!)].map((n, i, a) => Math.max(0, n - (a[i - 1] ?? 0))) };
    }
    return { total, puesto, reparto, ...componTabla(primeros, antes.reverse(), yo, despues.filter(m => m.id !== usuario.uid), puesto) };
  }

  private conecta() { return this.conexion ??= this.abre().catch(e => { this.conexion = undefined; throw e; }); }

  private async abre(): Promise<Conexion> {
    const r = await fetch('/__/firebase/init.json');
    if (!r.ok || !r.headers.get('content-type')?.includes('json')) throw new Error('Esta web no se sirve desde Firebase Hosting');
    const config = await r.json();
    if (!config.apiKey) throw new Error('Falta registrar la app web en el proyecto de Firebase');
    const [{ initializeApp }, { getAuth, signInAnonymously }, f] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore/lite')]);
    const app = initializeApp(config), auth = getAuth(app);
    await auth.authStateReady();
    return { f, db: f.getFirestore(app), usuario: auth.currentUser ?? (await signInAnonymously(auth)).user };
  }
}

const aMarca = (id: string, d: Record<string, unknown>): Marca => ({ id, apodo: limpiaApodo(String(d['apodo'] ?? '')) || 'Bola', ms: Number(d['ms']), bola: aspectoValido({ color: String(d['color']), lunares: String(d['lunares']) }) });
