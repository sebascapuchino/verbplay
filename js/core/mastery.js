import {state} from './state.js';
import {clean} from './utils.js';

// Memoria de dominio por elemento (en este dispositivo, por estudiante). Sistema de cajas tipo Leitner:
// cada acierto sube el elemento una caja y aleja su próximo repaso; un fallo lo devuelve a la caja 0 (toca repasarlo ya).
// Identificadores: w:<verbo en inglés> (vocabulario) · c:<verbo> (conjugación del verbo) · g:<tiempo>|<tipo> (regla gramatical).
export const GAPS = [0, 1, 2, 4, 8, 16, 32]; // días hasta el próximo repaso según la caja
const DAY = 864e5;
const key = () => 'vp_mastery_' + (state.user ? state.user.id : 'anon');
let cache = null, cacheKey = '';

function load() {
  const k = key();
  if (cache && cacheKey === k) return cache;
  try { cache = JSON.parse(localStorage[k] || '{}') || {}; } catch (e) { cache = {}; }
  cacheKey = k;
  return cache;
}
const save = () => { try { localStorage[cacheKey] = JSON.stringify(cache); } catch (e) { console.warn(e); } };

export const wid = w => 'w:' + clean(w.en);
export const cid = en => 'c:' + clean(en).split(' ')[0];
export const gid = (tense, mode) => 'g:' + tense + '|' + mode;

// Anota una respuesta: good = true/false. Devuelve el registro actualizado {ok, bad, box, due, last}.
export function record(id, good, now = Date.now()) {
  const d = load(), r = d[id] || (d[id] = {ok: 0, bad: 0, box: 0, due: 0, last: 0});
  if (good) { r.ok++; r.box = Math.min(r.box + 1, GAPS.length - 1); } else { r.bad++; r.box = 0; }
  r.last = now; r.due = now + GAPS[r.box] * DAY;
  save();
  return r;
}
export const getMastery = id => load()[id] || null;
export const allMastery = () => ({...load()});
// Lo que nunca se ha practicado también cuenta como pendiente.
export const isDue = (id, now = Date.now()) => { const r = load()[id]; return !r || r.due <= now; };
export function clearMastery() {
  load(); cache = {};
  try { localStorage.removeItem(cacheKey); } catch (e) { console.warn(e); }
}
