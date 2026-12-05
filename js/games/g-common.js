import {state} from '../core/state.js';
import {pool} from '../core/words.js';
import {clean, cap} from '../core/utils.js';
import {TENSES, tenseById} from '../grammar/tenses.js';

// Verbos de una sola palabra aptos para conjugar (se excluye 'be').
export const verbsPool = () => pool().filter(w => /^[a-z]{2,}$/.test(clean(w.en)) && clean(w.en) !== 'be');
// Tiempos habilitados por el admin. kind: 'be' (verbo to be) o 'verb' (resto).
export const enabledTenses = kind => {
  const on = TENSES.filter(t => state.cfg.enabledTenses.includes(t.id) && t.id.startsWith('be_') === (kind === 'be'));
  return on.length ? on : [tenseById(kind === 'be' ? 'be_present' : 'present_simple')];
};
export const MODE_LABEL = {aff: 'afirmativa', neg: 'negativa', q: 'pregunta'};
// Cambia el sujeto de una oración ya construida (sirve para fabricar errores de concordancia).
export const swapSubject = (tokens, from, to) => tokens.map((x, i) => (x.toLowerCase() === from.toLowerCase() && (from !== 'I' || x === 'I')) ? (to === 'I' ? 'I' : i === 0 ? cap(to) : to) : x);
