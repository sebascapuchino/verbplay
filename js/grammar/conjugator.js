import {clean} from '../core/utils.js';
import {IRR_EN, ES_PAST, ES_PART, ES_GER} from '../data/irregulars.js';

// Reglas de formación de verbos en inglés y español. Para corregir una regla, edita aquí.
const cvc = v => /^[^aeiou]*[aeiou][^aeiouwxy]$/.test(v) && v.length <= 4;

export function third(v) {
  if (v === 'have') return 'has';
  if (v === 'be') return 'is';
  if (/(s|sh|ch|x|z|o)$/.test(v)) return v + 'es';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
  return v + 's';
}
export function ing(v) {
  if (v === 'be') return 'being';
  if (/ie$/.test(v)) return v.slice(0, -2) + 'ying';
  if (/[^e]e$/.test(v)) return v.slice(0, -1) + 'ing';
  if (cvc(v)) return v + v.slice(-1) + 'ing';
  return v + 'ing';
}
const ed = v => /e$/.test(v) ? v + 'd' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied' : cvc(v) ? v + v.slice(-1) + 'ed' : v + 'ed';
export const past = v => IRR_EN[v] ? IRR_EN[v][0] : ed(v);
export const part = v => IRR_EN[v] ? IRR_EN[v][1] : ed(v);
export const base = en => clean(en).split(' ')[0];
export const rest = en => clean(en).split(' ').slice(1).join(' ');

// Todas las formas de un verbo en inglés: base, resto de la frase, 3.ª persona, -ing, pasado y participio.
export function verbForms(en) {
  const b = base(en);
  return {b, r: rest(en), third: third(b), ing: ing(b), past: past(b), part: part(b)};
}
export function enForm(en, key) {
  const f = verbForms(en);
  const x = {past: f.past, participle: f.part, gerund: f.ing, third: f.third}[key];
  return x ? [x, f.r].filter(Boolean).join(' ') : null;
}
export function esForm(es, key) {
  const v = String(es || '').trim().toLowerCase().replace(/^(el|la) /, '').split(' ')[0].replace(/se$/, '');
  if (!/(ar|er|ir|ír)$/.test(v)) return null;
  const stem = v.slice(0, -2), ar = /ar$/.test(v);
  if (key === 'past') return ES_PAST[v] || stem + (ar ? 'ó' : 'ió');
  if (key === 'participle') return ES_PART[v] || stem + (ar ? 'ado' : 'ido');
  if (key === 'gerund') return ES_GER[v] || stem + (ar ? 'ando' : 'iendo');
  return null;
}
// Forma guardada por el admin o, si no existe, la generada por reglas (marcada como auto).
export function getForm(w, key) {
  const st = w.forms && w.forms[key];
  return {es: (st && st.es) || esForm(w.es, key) || '—', en: (st && st.en) || enForm(w.en, key) || '—', auto: !(st && st.es && st.en)};
}
export function autoForms(es, en, forms) {
  const f = {};
  (forms || []).filter(t => t.enabled).forEach(t => { const e = esForm(es, t.key), n = enForm(en, t.key); if (e || n) f[t.key] = {es: e || '', en: n || '', auto: true}; });
  return f;
}
