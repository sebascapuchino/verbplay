import {$, norm, slug, toast, openModal, closeModal, esc} from '../core/utils.js';
import {state, DEV, clearT} from '../core/state.js';
import {FB, db, fs, ensureAuth} from '../core/firebase.js';
import {loadWords} from '../core/words.js';
import {refreshHeader} from '../core/points.js';
import {CODE_RE, normCode, reserveCode, findCode} from '../core/codes.js';
import {screen} from './screens.js';

let pending = null, namesCache = null;

// Crea el código de acceso del perfil y lo guarda en su documento. Si falla (por ejemplo, reglas sin publicar), devuelve '' y se reintenta en la próxima entrada.
async function assignCode(ref, id, name) {
  try { const code = await reserveCode(name, id); await fs.updateDoc(ref, {code}); return code; }
  catch (e) { console.warn(e); return ''; }
}

async function finish(id, name, code, fresh) {
  state.user = {id, name, code};
  localStorage.vp_user = JSON.stringify(state.user);
  await loadWords(); refreshHeader();
  $('#hello').textContent = 'Hola, ' + name.split(' ')[0] + ' 👋';
  screen('sMenu');
  if (fresh && code) { $('#codeBig').textContent = code; openModal('mCode'); }
}

// Entrada por nombre. Si el nombre ya existe en otro dispositivo se pide confirmar (o se puede usar el código).
async function start(name, confirmed) {
  const msg = $('#loginMsg'); msg.textContent = '';
  if (name.split(' ').filter(Boolean).length < 2 || name.length < 5) { msg.textContent = 'Escribe tu nombre y apellido.'; return; }
  const id = slug(name);
  if (!id) { msg.textContent = 'Nombre no válido.'; return; }
  let code = '', fresh = false;
  try {
    if (FB) {
      await ensureAuth();
      const ref = fs.doc(db, 'users', id), snap = await fs.getDoc(ref);
      if (!snap.exists()) {
        await fs.setDoc(ref, {name, points: 0, sessions: 1, createdAt: fs.serverTimestamp(), lastSeen: fs.serverTimestamp(), devices: [DEV], multiDevice: false});
        try { await fs.setDoc(fs.doc(db, 'names', id), {name}); } catch (e) { console.warn(e); }
        code = await assignCode(ref, id, name); fresh = !!code;
      } else {
        const d = snap.data(); name = d.name || name; code = d.code || '';
        if (!(d.devices || []).includes(DEV)) {
          if (!confirmed) { pending = name; openModal('mDev'); return; }
          await fs.updateDoc(ref, {devices: fs.arrayUnion(DEV), multiDevice: true, sessions: fs.increment(1), lastSeen: fs.serverTimestamp()});
        } else await fs.updateDoc(ref, {sessions: fs.increment(1), lastSeen: fs.serverTimestamp()});
        if (!code) { code = await assignCode(ref, id, name); fresh = !!code; }
      }
    }
  } catch (e) { console.error(e); toast('Sin conexión con Firebase: modo local'); }
  await finish(id, name, code, fresh);
}

// Entrada por código: abre el perfil asociado sin escribir el nombre ni confirmar el dispositivo.
async function startWithCode(raw) {
  const msg = $('#loginMsg'), code = normCode(raw); msg.textContent = '';
  if (!CODE_RE.test(code)) { msg.textContent = 'El código tiene 2 letras y 4 números, por ejemplo J47P29.'; return; }
  if (!FB) { msg.textContent = 'El código necesita conexión con Firebase.'; return; }
  try {
    await ensureAuth();
    const uid = await findCode(code);
    if (!uid) { msg.textContent = 'No encontramos ese código. Revisa que esté bien escrito.'; return; }
    const ref = fs.doc(db, 'users', uid), snap = await fs.getDoc(ref);
    if (!snap.exists()) { msg.textContent = 'Ese código no tiene un perfil asociado.'; return; }
    const d = snap.data(), upd = {sessions: fs.increment(1), lastSeen: fs.serverTimestamp()};
    if (!(d.devices || []).includes(DEV)) { upd.devices = fs.arrayUnion(DEV); upd.multiDevice = true; }
    await fs.updateDoc(ref, upd);
    await finish(uid, d.name || uid, code, false);
  } catch (e) { console.error(e); msg.textContent = 'No se pudo comprobar el código. Revisa tu conexión e inténtalo de nuevo.'; }
}

export function initLogin() {
  $('#btnStart').onclick = () => start($('#inName').value.trim().replace(/ +/g, ' '), false);
  $('#inName').addEventListener('keydown', e => { if (e.key === 'Enter') $('#btnStart').click(); });
  $('#btnHaveCode').onclick = () => { const box = $('#codeBox'); box.hidden = !box.hidden; if (!box.hidden) $('#inCode').focus(); };
  $('#btnCode').onclick = () => startWithCode($('#inCode').value);
  $('#inCode').addEventListener('keydown', e => { if (e.key === 'Enter') $('#btnCode').click(); });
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
