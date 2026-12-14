import {auth, db, fs, signOut} from '../core/firebase.js';

// Apoyo del acceso de profesores (página /admin/). El acceso secreto por toques en el logo ya no existe.
// El permiso lo dan las reglas de Firestore (lista de UIDs en firestore.rules).
export const ERR = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/invalid-email': 'El correo no tiene un formato válido.',
  'auth/user-not-found': 'No existe un usuario con ese correo en Authentication.',
  'auth/wrong-password': 'Contraseña incorrecta.',
  'auth/missing-password': 'Escribe la contraseña.',
  'auth/operation-not-allowed': 'Activa «Correo/contraseña» en Authentication > Sign-in method.',
  'auth/unauthorized-domain': 'Dominio no autorizado: añádelo en Authentication > Settings > Authorized domains.',
  'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos.',
  'auth/network-request-failed': 'Sin conexión con Firebase.',
  'auth/weak-password': 'La contraseña nueva es muy débil. Usa al menos 8 caracteres.',
  'auth/requires-recent-login': 'Vuelve a entrar y repite el cambio de contraseña.',
  'unavailable': 'Firestore no responde. Revisa que la base de datos esté creada.'
};
export const why = (e, d) => ERR[e && e.code] || (d + ' (' + ((e && (e.code || e.message)) || 'error') + ')');

// Comprueba que la cuenta sea de profesor. Devuelve '' si lo es, o el mensaje de error (y cierra la sesión).
export async function checkAdmin(user) {
  try { await fs.getDocs(fs.query(fs.collection(db, 'users'), fs.limit(1))); return ''; }
  catch (e) {
    console.warn(e);
    try { await signOut(auth); } catch (err) { console.warn(err); }
    return e.code === 'permission-denied'
      ? 'Entraste, pero esta cuenta no tiene permiso de admin (o las reglas aún no están publicadas). Tu UID es ' + user.uid + ': agrégalo en adminUids() de firestore.rules y publícalas.'
      : why(e, 'No se pudo verificar el permiso de admin');
  }
}
