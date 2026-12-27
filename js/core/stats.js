import {state} from './state.js';
import {FB, db, fs, ensureAuth} from './firebase.js';

// Rastreo de práctica. Guarda CONTADORES (no cada respuesta) en progress/<id>.stats (solo lo leen los profesores):
//  g.<juego>: {n partidas, ok, t, p puntos} · t.<tiempo>: {ok, t} · m.<modo>: {ok, t} · c.<tiempo>_<modo>: {ok, t}
//  k.<tema>: {ok, t} · s.<tema>: {y, n} (tips: lo entiendo / no lo entiendo) · d.d<AAAAMMDD>: {ok, t}
// Los contadores se acumulan en memoria y se envían juntos al terminar cada partida (y al cerrar la página).
const buf = {};
export const skey = s => String(s).replace(/[^a-zA-Z0-9_]/g, '_');
const bump = (path, n = 1) => { if (n) buf[path] = (buf[path] || 0) + n; };
const pad = n => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => 'd' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());

// Una respuesta: good (true/false) y meta {tense, mode, topic}.
export function track(good, meta = {}) {
  if (!FB || !state.user) return;
  const ok = good ? 1 : 0, add = p => { bump(p + '.t'); bump(p + '.ok', ok); };
  if (meta.tense) add('stats.t.' + skey(meta.tense));
  if (meta.mode) add('stats.m.' + skey(meta.mode));
  if (meta.tense && meta.mode) add('stats.c.' + skey(meta.tense) + '_' + skey(meta.mode));
  if (meta.topic) add('stats.k.' + skey(meta.topic));
}

// Tarjeta de Tips deslizada: entendida o no.
export function swipe(topic, understood) {
  if (!FB || !state.user) return;
  track(understood, {topic});
  bump('stats.s.' + skey(topic) + (understood ? '.y' : '.n'));
}

// Partida terminada: juego, aciertos, total de preguntas y puntos.
export function recordGame(game, ok, total, pts) {
  if (!FB || !state.user || !game) return;
  const p = 'stats.g.' + skey(game), d = 'stats.d.' + dayKey();
  bump(p + '.n'); bump(p + '.ok', ok); bump(p + '.t', total); bump(p + '.p', pts);
  bump(d + '.ok', ok); bump(d + '.t', total);
  flush();
}

// Convierte las rutas con puntos (stats.t.present_simple.ok) en un objeto anidado con incrementos.
const nest = (paths, snap) => {
  const o = {};
  paths.forEach(p => {
    const k = p.split('.'); let c = o;
    for (const x of k.slice(0, -1)) c = c[x] = c[x] || {};
    c[k[k.length - 1]] = fs.increment(snap[p]);
  });
  return o;
};

let busy = false;
export async function flush() {
  if (!FB || !state.user || busy) return;
  const paths = Object.keys(buf);
  if (!paths.length) return;
  const snap = {};
  paths.forEach(p => { snap[p] = buf[p]; delete buf[p]; });
  busy = true;
  try {
    await ensureAuth();
    await fs.setDoc(fs.doc(db, 'progress', state.user.id), {...nest(paths, snap), lastSeen: fs.serverTimestamp()}, {merge: true});
  } catch (e) { console.warn(e); paths.forEach(p => bump(p, snap[p])); }
  busy = false;
}

export function initStats() {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  window.addEventListener('pagehide', flush);
  setInterval(flush, 30000);
}
