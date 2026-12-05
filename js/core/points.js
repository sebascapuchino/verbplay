import {$} from './utils.js';
import {state} from './state.js';
import {FB, db, fs, ensureAuth} from './firebase.js';

// Los puntos viven en localStorage (por dispositivo). Cada partida suma un resumen a Firestore.
const key = () => 'vp_pts_' + state.user.id;
export const getPts = () => state.user ? +(localStorage[key()] || 0) : 0;
export function refreshHeader() {
  $('#who').textContent = state.user ? '👤 ' + state.user.name : '';
  $('#pts').textContent = '⭐ ' + getPts();
  $('#btnOut').style.display = state.user ? '' : 'none';
}
export async function addPoints(p) {
  if (!state.user) return;
  localStorage[key()] = getPts() + p; refreshHeader();
  if (!FB) return;
  try { await ensureAuth(); await fs.updateDoc(fs.doc(db, 'users', state.user.id), {points: fs.increment(p), lastSeen: fs.serverTimestamp()}); } catch (e) { console.warn(e); }
}
