import {$, openModal, closeModal} from '../core/utils.js';
import {FB, auth} from '../core/firebase.js';
import {loadWords} from '../core/words.js';
import {signInWithEmailAndPassword, onAuthStateChanged, EmailAuthProvider, reauthenticateWithCredential, updatePassword} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {why, checkAdmin} from './gate.js';

// Página /admin/: acceso de profesores con correo y contraseña asignados por el administrador (no hay registro).
let busy = false, opened = false;

async function enter(user) {
  if (busy || opened || user.isAnonymous) return;
  busy = true; const m = $('#adMsg'); m.textContent = '';
  try {
    const bad = await checkAdmin(user);
    if (bad) { m.textContent = bad; return; }
    await loadWords();
    const mod = await import('./admin.js');
    await mod.openAdmin(); opened = true;
  } catch (e) { console.error(e); m.textContent = 'No se pudo abrir el panel: ' + (e.message || e); }
  finally { busy = false; }
}

async function changePassword() {
  const m = $('#pwMsg'), cur = $('#pwCur').value, nw = $('#pwNew').value, again = $('#pwNew2').value, u = auth.currentUser;
  m.className = 'msg e'; m.textContent = '';
  if (!u || !u.email) { m.textContent = 'No hay una sesión de profesor activa.'; return; }
  if (!cur) { m.textContent = 'Escribe tu contraseña actual.'; return; }
  if (nw.length < 8) { m.textContent = 'La contraseña nueva debe tener al menos 8 caracteres.'; return; }
  if (nw !== again) { m.textContent = 'Las dos contraseñas nuevas no coinciden.'; return; }
  if (nw === cur) { m.textContent = 'La contraseña nueva debe ser distinta de la actual.'; return; }
  try {
    await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, cur));
    await updatePassword(u, nw);
    ['pwCur', 'pwNew', 'pwNew2'].forEach(id => { $('#' + id).value = ''; });
    m.className = 'msg o'; m.textContent = 'Contraseña actualizada.';
  } catch (e) {
    console.warn(e);
    m.textContent = e.code === 'auth/invalid-credential' || e.code === 'auth/wrong-password' ? 'La contraseña actual no es correcta.' : why(e, 'No se pudo cambiar la contraseña');
  }
}

document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeModal(b.dataset.close));
if (!FB) $('#adMsg').textContent = 'Configura Firebase primero (js/config/firebase-config.js).';
else {
  $('#adGo').onclick = async () => {
    const m = $('#adMsg'); m.textContent = '';
    try { await signInWithEmailAndPassword(auth, $('#adEmail').value.trim(), $('#adPass').value); $('#adPass').value = ''; }
    catch (e) { console.warn(e); m.textContent = why(e, 'No se pudo iniciar sesión'); }
  };
  $('#adPass').addEventListener('keydown', e => { if (e.key === 'Enter') $('#adGo').click(); });
  $('#adPassBtn').onclick = () => { ['pwCur', 'pwNew', 'pwNew2'].forEach(id => { $('#' + id).value = ''; }); $('#pwMsg').textContent = ''; openModal('mPass'); };
  $('#pwSave').onclick = changePassword;
  onAuthStateChanged(auth, u => {
    if (u && !u.isAnonymous) enter(u);
    else { opened = false; $('#admin').classList.remove('on'); }
  });
}
