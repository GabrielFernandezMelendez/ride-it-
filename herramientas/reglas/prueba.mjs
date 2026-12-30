// Prueba firestore.rules contra el emulador. Se ejecuta en cada PR.
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, doc, getCountFromServer, getDocs, limit, orderBy, query, serverTimestamp, setDoc, where } from 'firebase/firestore';

const e = await initializeTestEnvironment({ projectId: 'demo-rodabola', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
const fecha = h => new Date(Date.now() + h * 36e5).toISOString().slice(0, 10), hoy = fecha(1);
const ana = e.authenticatedContext('ana').firestore(), nadie = e.unauthenticatedContext().firestore();
const marca = m => ({ apodo: 'Ana', ms: 30000, color: '#e04a33', lunares: '#ffffff', cuando: serverTimestamp(), ...m });
const pon = (db, uid, m, dia = hoy) => setDoc(doc(db, 'dias', dia, 'marcas', uid), marca(m));
const casos = [
  ['guarda su marca', assertSucceeds, () => pon(ana, 'ana')],
  ['mejora su tiempo', assertSucceeds, () => pon(ana, 'ana', { ms: 25000 })],
  ['cambia de color sin tocar el tiempo', assertSucceeds, () => pon(ana, 'ana', { ms: 25000, color: '#3f9fe0' })],
  ['no empeora el tiempo', assertFails, () => pon(ana, 'ana', { ms: 26000 })],
  ['no escribe la marca de otro', assertFails, () => pon(ana, 'leo')],
  ['no escribe en otro día', assertFails, () => pon(ana, 'ana', {}, fecha(-48))],
  ['no guarda tiempos imposibles', assertFails, () => pon(ana, 'ana', { ms: 500 })],
  ['no guarda apodos largos', assertFails, () => pon(ana, 'ana', { ms: 20000, apodo: 'x'.repeat(17) })],
  ['no guarda campos de más', assertFails, () => pon(ana, 'ana', { ms: 20000, admin: true })],
  ['sin cuenta no escribe', assertFails, () => pon(nadie, 'ana', { ms: 20000 })],
  ['sin cuenta no lee', assertFails, () => getDocs(collection(nadie, 'dias', hoy, 'marcas'))],
  ['consulta la tabla', assertSucceeds, () => getDocs(query(collection(ana, 'dias', hoy, 'marcas'), where('ms', '<', 9e5), orderBy('ms', 'desc'), limit(2)))],
  ['cuenta jugadores', assertSucceeds, () => getCountFromServer(query(collection(ana, 'dias', hoy, 'marcas'), where('ms', '<', 9e5)))],
];
let mal = 0;
for (const [nombre, comprueba, accion] of casos) try { await comprueba(accion()); console.log('✓', nombre); } catch (x) { mal++; console.error('✗', nombre, x.message); }
await e.cleanup();
process.exit(mal ? 1 : 0);
