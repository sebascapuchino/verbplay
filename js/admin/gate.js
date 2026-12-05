import {$, openModal, closeModal} from '../core/utils.js';
import {FB, auth, db, fs, signInWithEmailAndPassword, signOut} from '../core/firebase.js';

// Acceso secreto: 5 clics rápidos (menos de 3 segundos) sobre el logo abren el login de admin.
// El panel solo se abre si el UID del usuario existe en la colección «admins» de Firestore.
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
    try {
      const cr = await signInWithEmailAndPassword(auth, $('#adEmail').value.trim(), $('#adPass').value);
      const a = await fs.getDoc(fs.doc(db, 'admins', cr.user.uid));
      if (!a.exists()) { await signOut(auth); m.textContent = 'Credenciales no válidas.'; return; }
      closeModal('mAdmin'); $('#adPass').value = '';
      const mod = await import('./admin.js');
      await mod.openAdmin();
    } catch (e) { console.warn(e); m.textContent = 'Credenciales no válidas.'; }
  };
}
