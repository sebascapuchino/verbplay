import {state} from '../core/state.js';
import {db, fs} from '../core/firebase.js';
import {loadWords} from '../core/words.js';

// Datos del panel admin (se recargan con el botón Actualizar).
export const AD = {users: [], words: [], reports: []};
const all = async c => (await fs.getDocs(fs.collection(db, c))).docs.map(d => ({id: d.id, ...d.data()}));

// Suma los contadores de dos árboles de estadísticas.
export const sumStats = (a, b) => {
  if (typeof a === 'number' || typeof b === 'number') return (+a || 0) + (+b || 0);
  const o = {...(a || {})};
  for (const k of Object.keys(b || {})) o[k] = sumStats(o[k], b[k]);
  return o;
};

// Las estadísticas antiguas estaban en users/<id>.stats (legibles por cualquiera). Se pasan a progress/<id> (solo profesores)
// y se borran de users. Si falla (por ejemplo, reglas sin publicar), se detiene y se reintenta en la próxima carga.
async function migrateLegacy(users) {
  const moved = new Set();
  for (const u of users) {
    if (!u.stats || !Object.keys(u.stats).length) continue;
    try {
      await fs.runTransaction(db, async tx => {
        const uref = fs.doc(db, 'users', u.id), pref = fs.doc(db, 'progress', u.id);
        const [us, ps] = await Promise.all([tx.get(uref), tx.get(pref)]);
        const legacy = us.exists() ? us.data().stats : null;
        if (!legacy) return;
        tx.set(pref, {stats: sumStats(ps.exists() ? ps.data().stats : {}, legacy)}, {merge: true});
        tx.update(uref, {stats: fs.deleteField()});
      });
      moved.add(u.id);
    } catch (e) { console.warn(e); break; }
  }
  return moved;
}

export async function load() {
  const users = await all('users'), moved = await migrateLegacy(users);
  const [words, reports, prog] = await Promise.all([all('words'), all('reports'), all('progress').catch(() => [])]);
  const byId = new Map(prog.map(p => [p.id, p.stats]));
  AD.users = users.map(u => ({...u, stats: moved.has(u.id) ? byId.get(u.id) : sumStats(u.stats, byId.get(u.id))}));
  AD.words = words; AD.reports = reports;
  await loadWords();
}

// Guarda ajustes en config/settings y los aplica en la app al instante.
export async function saveCfg(patch) {
  await fs.setDoc(fs.doc(db, 'config', 'settings'), patch, {merge: true});
  Object.assign(state.cfg, patch);
  document.dispatchEvent(new Event('vp:words'));
}

export const openReports = () => AD.reports.filter(r => r.status === 'open').length;
