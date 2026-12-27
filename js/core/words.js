import {state} from './state.js';
import {clean, shuffle, esc} from './utils.js';
import {FB, db, fs, ensureAuth} from './firebase.js';
import {SEED} from '../data/seed.js';
import {DEFAULT_AREAS} from '../data/areas.js';
import {DEFAULT_FORMS} from '../data/forms.js';
import {levelOf} from '../data/levels.js';
import {EVALUATED, TENSES_REV} from '../grammar/evaluated.js';

export const mergeBy = (base, saved) => [...base.map(d => ({...d, ...((saved || []).find(s => s.key === d.key) || {})})), ...(saved || []).filter(s => !base.some(d => d.key === s.key))];
export const areaOf = k => (state.cfg.areas || []).find(a => a.key === k);
export const areaLabel = k => { const a = areaOf(k); return a ? `${a.emoji || '🗂'} ${a.label}` : (k || 'General'); };
export const areaOptions = sel => `<option value=''>📘 General (sin carpeta)</option>` + (state.cfg.areas || []).map(a => `<option value='${esc(a.key)}' ${a.key === sel ? 'selected' : ''}>${esc(a.emoji || '🗂')} ${esc(a.label)}</option>`).join('');

// Palabras según la carpeta elegida en «Practicar con» (sin filtrar por nivel).
export const basePool = () => state.pool === 'all' ? state.words : state.pool === 'general' ? state.words.filter(w => !w.area) : state.words.filter(w => w.area === state.pool);
// Palabras de la carpeta y del nivel de uso elegidos: es la lista que usan todos los juegos.
export const pool = () => state.level ? basePool().filter(w => levelOf(w) === state.level) : basePool();

// Elige hasta n palabras sin repetir español ni inglés.
export function uniq(arr, n) {
  const a = new Set(), b = new Set(), out = [];
  for (const w of shuffle(arr)) { const x = clean(w.es), y = clean(w.en); if (a.has(x) || b.has(y)) continue; a.add(x); b.add(y); out.push(w); if (out.length >= n) break; }
  return out;
}
// Todas las traducciones válidas de una palabra (por si el español se repite).
export const answers = (q, dir) => new Set(state.words.filter(x => clean(dir ? x.es : x.en) === clean(q)).map(x => clean(dir ? x.en : x.es)));

export async function loadWords() {
  const dbList = [], extra = JSON.parse(localStorage.vp_extra || '[]');
  if (FB) {
    try {
      await ensureAuth();
      const snap = await fs.getDocs(fs.collection(db, 'words'));
      snap.forEach(d => { const w = d.data(); if (w.status === 'pending') return; dbList.push({id: d.id, es: w.es, en: w.en, type: w.type || 'verb', area: w.area || undefined, forms: w.forms || {}, addedBy: w.addedBy, createdAt: w.createdAt}); });
      const c = await fs.getDoc(fs.doc(db, 'config', 'settings'));
      if (c.exists()) Object.assign(state.cfg, c.data());
    } catch (e) { console.warn(e); }
  }
  const c = state.cfg;
  c.forms = mergeBy(DEFAULT_FORMS, c.forms); c.areas = mergeBy(DEFAULT_AREAS, c.areas);
  if (!Array.isArray(c.enabledTenses) || c.tensesRev !== TENSES_REV) c.enabledTenses = [...EVALUATED];
  const seen = new Set();
  state.words = [...dbList, ...extra, ...SEED].filter(w => { const k = clean(w.en); if (seen.has(k)) return false; seen.add(k); return true; });
  document.dispatchEvent(new Event('vp:words'));
}
