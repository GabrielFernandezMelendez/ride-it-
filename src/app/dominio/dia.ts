/** El mapa cambia a medianoche en España, sea cual sea la zona horaria del jugador. */
const ZONA = 'Europe/Madrid';
const partes = (d: Date) => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(p => [p.type, p.value]));

export function diaDe(ahora: Date): string {
  const p = partes(ahora);
  return `${p['year']}-${p['month']}-${p['day']}`;
}
export function minutosHastaElCambio(ahora: Date): number {
  const p = partes(ahora);
  return 1440 - (+p['hour'] * 60 + +p['minute']);
}
export function fechaLarga(dia: string): string {
  const t = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(dia + 'T12:00:00Z'));
  return t[0].toUpperCase() + t.slice(1).replace(',', '');
}
export function enTexto(minutos: number): string {
  const h = Math.floor(minutos / 60), m = minutos % 60;
  return h ? `${h} h ${m} min` : `${m} min`;
}
/** 33400 → 0:33,4 */
export function tiempo(ms: number): string {
  const d = Math.floor(ms / 100);
  return `${Math.floor(d / 600)}:${String(Math.floor(d / 10) % 60).padStart(2, '0')},${d % 10}`;
}
