import {$, norm, slug, toast, openModal, closeModal, esc} from '../core/utils.js';
import {state, DEV, clearT} from '../core/state.js';
import {FB, db, fs, ensureAuth} from '../core/firebase.js';
import {loadWords} from '../core/words.js';
import {refreshHeader} from '../core/points.js';
import {screen} from './screens.js';

let pending = null, namesCache = null;

// Entrada sin contraseña: nombre y apellido. Si el nombre ya existe en otro dispositivo se pide confirmar.
async function start(name, confirmed) {
  const msg = $('#loginMsg'); msg.textContent = '';
  if (name.split(' ').filter(Boolean).length < 2 || name.length < 5) { msg.textContent = 'Escribe tu nombre y apellido.'; return; }
  const id = slug(name);
  if (!id) { msg.textContent = 'Nombre no válido.'; return; }
  try {
    if (FB) {
      await ensureAuth();
      const ref = fs.doc(db, 'users', id), snap = await fs.getDoc(ref);
      if (!snap.exists()) {
        await fs.setDoc(ref, {name, points: 0, sessions: 1, createdAt: fs.serverTimestamp(), lastSeen: fs.serverTimestamp(), devices: [DEV], multiDevice: false});
        try { await fs.setDoc(fs.doc(db, 'names', id), {name}); } catch (e) { console.warn(e); }
      } else {
        const d = snap.data(); name = d.name || name;
        if (!(d.devices || []).includes(DEV)) {
          if (!confirmed) { pending = name; openModal('mDev'); return; }
          await fs.updateDoc(ref, {devices: fs.arrayUnion(DEV), multiDevice: true, sessions: fs.increment(1), lastSeen: fs.serverTimestamp()});
        } else await fs.updateDoc(ref, {sessions: fs.increment(1), lastSeen: fs.serverTimestamp()});
      }
    }
  } catch (e) { console.error(e); toast('Sin conexión con Firebase: modo local'); }
  state.user = {id, name};
  localStorage.vp_user = JSON.stringify(state.user);
  await loadWords(); refreshHeader();
  $('#hello').textContent = 'Hola, ' + name.split(' ')[0] + ' 👋';
  screen('sMenu');
}

export function initLogin() {
  $('#btnStart').onclick = () => start($('#inName').value.trim().replace(/ +/g, ' '), false);
  $('#inName').addEventListener('keydown', e => { if (e.key === 'Enter') $('#btnStart').click(); });
  $('#devYes').onclick = () => { closeModal('mDev'); start(pending, true); };
  $('#inName').addEventListener('input', async e => {
    if (!FB || e.target.value.length < 2) return;
    try {
      if (!namesCache) { await ensureAuth(); const s = await fs.getDocs(fs.collection(db, 'names')); namesCache = s.docs.map(d => d.data().name); }
      $('#dlNames').innerHTML = namesCache.filter(n => norm(n).includes(norm(e.target.value))).slice(0, 8).map(n => `<option value='${esc(n)}'>`).join('');
    } catch (err) { console.warn(err); }
  });
  $('#btnOut').onclick = () => { localStorage.removeItem('vp_user'); state.user = null; clearT(); refreshHeader(); screen('sLogin'); };
  const saved = localStorage.vp_user;
  if (saved) { try { const u = JSON.parse(saved); $('#inName').value = u.name; start(u.name, false); } catch (e) { console.warn(e); } }
}
