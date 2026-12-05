import {state} from '../core/state.js';
import {db, fs} from '../core/firebase.js';
import {loadWords} from '../core/words.js';

// Datos del panel admin (se recargan con el botón Actualizar).
export const AD = {users: [], words: [], reports: []};
const all = async c => (await fs.getDocs(fs.collection(db, c))).docs.map(d => ({id: d.id, ...d.data()}));

export async function load() {
  [AD.users, AD.words, AD.reports] = await Promise.all([all('users'), all('words'), all('reports')]);
  await loadWords();
}

// Guarda ajustes en config/settings y los aplica en la app al instante.
export async function saveCfg(patch) {
  await fs.setDoc(fs.doc(db, 'config', 'settings'), patch, {merge: true});
  Object.assign(state.cfg, patch);
  document.dispatchEvent(new Event('vp:words'));
}

export const openReports = () => AD.reports.filter(r => r.status === 'open').length;
