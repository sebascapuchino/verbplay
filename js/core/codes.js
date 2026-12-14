import {norm} from './utils.js';
import {db, fs} from './firebase.js';

// Código de acceso: inicial + 2 dígitos + inicial + 2 dígitos (ej. J47P29). Las iniciales son las mismas del círculo de la cuenta.
export const CODE_RE = /^[A-Z][0-9]{2}[A-Z][0-9]{2}$/;
export const normCode = s => String(s || '').toUpperCase().replace(/[\s-]/g, '');

// Dos iniciales (primer nombre y último apellido), sin tildes.
export const initials = name => {
  const w = norm(name).split(' ').filter(Boolean), pick = s => ((s || '').match(/[a-z]/) || ['x'])[0].toUpperCase();
  return pick(w[0]) + pick(w[w.length - 1]);
};
const two = () => String(Math.floor(Math.random() * 100)).padStart(2, '0');

// Reserva un código libre. Las reglas de Firestore solo permiten crear un documento que no existe,
// así que un código ocupado se rechaza y se prueba otro: ningún código se repite.
export async function reserveCode(name, userId) {
  const [a, b] = initials(name);
  for (let n = 0; n < 8; n++) {
    const code = a + two() + b + two();
    try { await fs.setDoc(fs.doc(db, 'codes', code), {userId, createdAt: fs.serverTimestamp()}); return code; }
    catch (e) { if (e.code !== 'permission-denied') throw e; }
  }
  throw new Error('No se pudo reservar un código libre');
}

export async function findCode(code) {
  const s = await fs.getDoc(fs.doc(db, 'codes', code));
  return s.exists() ? s.data().userId : null;
}
