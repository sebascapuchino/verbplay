import {$, openModal, closeModal} from '../core/utils.js';
import {FB, auth, db, fs, signInWithEmailAndPassword, signOut} from '../core/firebase.js';

// Acceso secreto: 5 clics rápidos (menos de 3 segundos) sobre el logo abren el login de admin.
// El panel solo se abre si el UID del usuario existe en la colección «admins» de Firestore.
const ERR = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/invalid-email': 'El correo no tiene un formato válido.',
  'auth/user-not-found': 'No existe un usuario con ese correo en Authentication.',
  'auth/wrong-password': 'Contraseña incorrecta.',
  'auth/missing-password': 'Escribe la contraseña.',
  'auth/operation-not-allowed': 'Activa «Correo/contraseña» en Authentication > Sign-in method.',
  'auth/unauthorized-domain': 'Dominio no autorizado: añádelo en Authentication > Settings > Authorized domains.',
  'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos.',
  'auth/network-request-failed': 'Sin conexión con Firebase.',
  'permission-denied': 'Firestore rechazó la lectura: publica firestore.rules en Firestore > Reglas.',
  'unavailable': 'Firestore no responde. Revisa que la base de datos esté creada.'
};
const why = (e, d) => ERR[e && e.code] || (d + ' (' + ((e && (e.code || e.message)) || 'error') + ')');

export function initGate() {
  let clicks = [];
  $('#logo').onclick = () => {
    const now = Date.now();
    clicks = clicks.filter(t => now - t < 3000); clicks.push(now);
    if (clicks.length >= 5) { clicks = []; $('#adMsg').textContent = ''; openModal('mAdmin'); }
  };
  $('#adGo').onclick = async () => {
    const m = $('#adMsg'); m.textContent = '';
    if (!FB) { m.textContent = 'Configura Firebase primero (js/config/firebase-config.js).'; return; }
    let cr;
    try { cr = await signInWithEmailAndPassword(auth, $('#adEmail').value.trim(), $('#adPass').value); }
    catch (e) { console.warn(e); m.textContent = why(e, 'No se pudo iniciar sesión'); return; }
    try {
      const a = await fs.getDoc(fs.doc(db, 'admins', cr.user.uid));
      if (!a.exists()) { await signOut(auth); m.textContent = 'Tu usuario existe, pero falta el documento admins/' + cr.user.uid + ' en Firestore.'; return; }
    } catch (e) { console.warn(e); await signOut(auth); m.textContent = why(e, 'No se pudo verificar el permiso de admin'); return; }
    closeModal('mAdmin'); $('#adPass').value = '';
    try { const mod = await import('./admin.js'); await mod.openAdmin(); }
    catch (e) { console.error(e); $('#adMsg').textContent = 'No se pudo abrir el panel: ' + (e.message || e); openModal('mAdmin'); }
  };
}
