import {$, esc} from './utils.js';
import {state} from './state.js';
import {FB, db, fs, ensureAuth} from './firebase.js';

// Los puntos viven en localStorage (por dispositivo). Cada partida suma un resumen a Firestore.
// El registro de movimientos (últimos 20) también es local y empieza desde esta versión.
const key = () => 'vp_pts_' + state.user.id;
const logKey = () => 'vp_log_' + state.user.id;
export const getPts = () => state.user ? +(localStorage[key()] || 0) : 0;
const readLog = () => { try { const l = JSON.parse(localStorage[logKey()] || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
const when = t => new Date(t).toLocaleString('es', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
const initials = name => {
  const w = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!w.length) return '?';
  const a = Array.from(w[0]);
  return (w.length > 1 ? a[0] + Array.from(w[w.length - 1])[0] : a.slice(0, 2).join('')).toUpperCase();
};
export function refreshHeader() {
  const u = state.user, btn = $('#btnAcc');
  btn.hidden = !u;
  btn.textContent = u ? initials(u.name) : '';
  btn.setAttribute('aria-label', u ? 'Mi cuenta: ' + u.name : 'Mi cuenta');
  $('#who').textContent = u ? u.name : '';
  $('#pts').textContent = '⭐ ' + getPts();
  const log = u ? readLog().slice(0, 5) : [];
  $('#ptsList').innerHTML = log.length ? log.map(e => `<li><span>${esc(when(e.t))}</span><b>+${+e.p || 0}</b></li>`).join('') : `<li class='mut'>Aún no hay movimientos. Aparecerán al sumar puntos.</li>`;
  if (!u) { $('#acct').hidden = true; btn.setAttribute('aria-expanded', 'false'); }
}
export async function addPoints(p) {
  if (!state.user) return;
  localStorage[key()] = getPts() + p;
  if (p) { try { localStorage[logKey()] = JSON.stringify([{t: Date.now(), p}, ...readLog()].slice(0, 20)); } catch (e) { console.warn(e); } }
  refreshHeader();
  if (!FB) return;
  try { await ensureAuth(); await fs.updateDoc(fs.doc(db, 'users', state.user.id), {points: fs.increment(p), lastSeen: fs.serverTimestamp()}); } catch (e) { console.warn(e); }
}
