import {clean} from '../core/utils.js';
import {IRR_EN, ES_PAST, ES_PART, ES_GER} from '../data/irregulars.js';

// Reglas de formación de verbos en inglés y español. Para corregir una regla, edita aquí. Las pruebas están en /tests/.

// Verbos de varias sílabas que duplican la consonante final (el acento cae en la última sílaba): beginning, admitted, preferred...
const DOUBLE = new Set('begin forget regret admit omit permit commit submit transmit refer prefer defer confer infer transfer occur recur incur concur control patrol compel expel repel propel equip rebel excel unwrap unplug unzip rewrap forbid offset upset reset overrun outrun rerun'.split(' '));
// Monosílabo consonante + vocal + consonante (stop, plan, quit, quiz): duplica la última letra.
const short = v => /^[^aeiou]*[aeiou][^aeiouwxy]$/.test(v.replace(/qu/g, 'q'));
const dbl = v => DOUBLE.has(v) || short(v);

export function third(v) {
  if (v === 'have') return 'has';
  if (v === 'be') return 'is';
  if (/[aeiou]z$/.test(v)) return v + 'zes';
  if (/(s|sh|ch|x|z)$/.test(v) || /[^aeiou]o$/.test(v)) return v + 'es';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
  return v + 's';
}
export function ing(v) {
  if (v === 'be') return 'being';
  if (/ie$/.test(v)) return v.slice(0, -2) + 'ying';
  if (/[^eoy]e$/.test(v)) return v.slice(0, -1) + 'ing';
  if (/ic$/.test(v)) return v + 'king';
  if (dbl(v)) return v + v.slice(-1) + 'ing';
  return v + 'ing';
}
const ed = v => /e$/.test(v) ? v + 'd' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied' : /ic$/.test(v) ? v + 'ked' : dbl(v) ? v + v.slice(-1) + 'ed' : v + 'ed';

// Irregulares: el verbo mismo o un compuesto con prefijo (rewrite, undo, overcome, mistake, forecast...).
const PREFIXES = ['re', 'un', 'over', 'under', 'out', 'mis', 'up', 'fore', 'with', 'inter'];
const NOT_COMPOUND = new Set(['relay']);
export function irr(v) {
  if (Object.hasOwn(IRR_EN, v)) return IRR_EN[v];
  if (NOT_COMPOUND.has(v)) return null;
  for (const p of PREFIXES) {
    const r = v.slice(p.length);
    if (v.startsWith(p) && r.length >= 2 && Object.hasOwn(IRR_EN, r)) return [p + IRR_EN[r][0], p + IRR_EN[r][1]];
  }
  return null;
}
export const isIrregular = v => !!irr(v);
export const past = v => { const i = irr(v); return i ? i[0] : ed(v); };
export const part = v => { const i = irr(v); return i ? i[1] : ed(v); };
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

// Español: pretérito fuerte de los compuestos (componer → compuso), participios irregulares y gerundios con -y-.
const ES_STRONG = {poner: 'puso', tener: 'tuvo', venir: 'vino', decir: 'dijo', hacer: 'hizo', traer: 'trajo', ducir: 'dujo'};
const ES_PART_SUF = {poner: 'puesto', hacer: 'hecho', decir: 'dicho', volver: 'vuelto', solver: 'suelto', scribir: 'scrito', cubrir: 'cubierto', abrir: 'abierto', romper: 'roto', morir: 'muerto'};
const ES_GER_SUF = {venir: 'viniendo', decir: 'diciendo'};
const suffix = (v, map) => { for (const r of Object.keys(map)) if (v.length > r.length && v.endsWith(r)) return v.slice(0, -r.length) + map[r]; return null; };
const yBefore = v => /(uir)$/.test(v) && !/(g|q)uir$/.test(v) || /(eer|aer|oír)$/.test(v);

export function esForm(es, key) {
  const v = String(es || '').trim().toLowerCase().replace(/^(el|la) /, '').split(' ')[0].replace(/se$/, '');
  if (!/(ar|er|ir|ír)$/.test(v)) return null;
  const stem = v.slice(0, -2), ar = /ar$/.test(v);
  if (key === 'past') return ES_PAST[v] || suffix(v, ES_STRONG) || (yBefore(v) ? stem + 'yó' : stem + (ar ? 'ó' : 'ió'));
  if (key === 'participle') {
    if (ES_PART[v]) return ES_PART[v];
    if (!/^(ben|mal)decir$/.test(v)) { const s = suffix(v, ES_PART_SUF); if (s) return s; }
    return /(aer|eer|eír|oír)$/.test(v) ? stem + 'ído' : stem + (ar ? 'ado' : 'ido');
  }
  if (key === 'gerund') return ES_GER[v] || suffix(v, ES_GER_SUF) || (yBefore(v) ? stem + 'yendo' : stem + (ar ? 'ando' : 'iendo'));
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
