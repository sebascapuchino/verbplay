import {verbForms} from './conjugator.js';

// ---- Sujetos y auxiliares (la 'fórmula' del idioma) ----
export const SUBJECTS = [
  {en: 'I', es: 'yo'}, {en: 'you', es: 'tú'}, {en: 'he', es: 'él'}, {en: 'she', es: 'ella'},
  {en: 'it', es: 'eso'}, {en: 'we', es: 'nosotros'}, {en: 'they', es: 'ellos'}
];
export const is3 = s => s === 'he' || s === 'she' || s === 'it';
export const beP = s => s === 'I' ? 'am' : is3(s) ? 'is' : 'are';
export const beS = s => (s === 'I' || is3(s)) ? 'was' : 'were';
export const haveP = s => is3(s) ? 'has' : 'have';
export const doP = s => is3(s) ? 'does' : 'do';
export const COMPLEMENTS = ['happy', 'tired', 'at home', 'a student', 'ready', 'in class', 'late', 'hungry'];

// Tiempos desbloqueados por defecto (el admin puede habilitar el resto desde el panel > Gramática).
export const DEFAULT_ENABLED = ['present_simple', 'present_continuous', 'past_simple', 'future_will', 'be_present', 'be_past', 'be_future'];

// Cada constructor devuelve [palabras, índice del auxiliar (-1 si no hay)].
const BUILD = {
  present_simple: (s, f, m) => m === 'aff' ? [[s, is3(s) ? f.third : f.b], -1] : m === 'neg' ? [[s, doP(s), 'not', f.b], 1] : [[doP(s), s, f.b], 0],
  present_continuous: (s, f, m) => m === 'aff' ? [[s, beP(s), f.ing], 1] : m === 'neg' ? [[s, beP(s), 'not', f.ing], 1] : [[beP(s), s, f.ing], 0],
  present_perfect: (s, f, m) => m === 'aff' ? [[s, haveP(s), f.part], 1] : m === 'neg' ? [[s, haveP(s), 'not', f.part], 1] : [[haveP(s), s, f.part], 0],
  present_perfect_continuous: (s, f, m) => m === 'aff' ? [[s, haveP(s), 'been', f.ing], 1] : m === 'neg' ? [[s, haveP(s), 'not', 'been', f.ing], 1] : [[haveP(s), s, 'been', f.ing], 0],
  past_simple: (s, f, m) => m === 'aff' ? [[s, f.past], -1] : m === 'neg' ? [[s, 'did', 'not', f.b], 1] : [['did', s, f.b], 0],
  past_continuous: (s, f, m) => m === 'aff' ? [[s, beS(s), f.ing], 1] : m === 'neg' ? [[s, beS(s), 'not', f.ing], 1] : [[beS(s), s, f.ing], 0],
  past_perfect: (s, f, m) => m === 'aff' ? [[s, 'had', f.part], 1] : m === 'neg' ? [[s, 'had', 'not', f.part], 1] : [['had', s, f.part], 0],
  future_will: (s, f, m) => m === 'aff' ? [[s, 'will', f.b], 1] : m === 'neg' ? [[s, 'will', 'not', f.b], 1] : [['will', s, f.b], 0],
  future_going: (s, f, m) => m === 'aff' ? [[s, beP(s), 'going', 'to', f.b], 1] : m === 'neg' ? [[s, beP(s), 'not', 'going', 'to', f.b], 1] : [[beP(s), s, 'going', 'to', f.b], 0],
  future_continuous: (s, f, m) => m === 'aff' ? [[s, 'will', 'be', f.ing], 1] : m === 'neg' ? [[s, 'will', 'not', 'be', f.ing], 1] : [['will', s, 'be', f.ing], 0],
  future_perfect: (s, f, m) => m === 'aff' ? [[s, 'will', 'have', f.part], 1] : m === 'neg' ? [[s, 'will', 'not', 'have', f.part], 1] : [['will', s, 'have', f.part], 0]
};
// Verbo to be como verbo principal (c = complemento, ej. ['at', 'home']).
const BE = {
  be_present: (s, c, m) => m === 'aff' ? [[s, beP(s), ...c], 1] : m === 'neg' ? [[s, beP(s), 'not', ...c], 1] : [[beP(s), s, ...c], 0],
  be_past: (s, c, m) => m === 'aff' ? [[s, beS(s), ...c], 1] : m === 'neg' ? [[s, beS(s), 'not', ...c], 1] : [[beS(s), s, ...c], 0],
  be_future: (s, c, m) => m === 'aff' ? [[s, 'will', 'be', ...c], 1] : m === 'neg' ? [[s, 'will', 'not', 'be', ...c], 1] : [['will', s, 'be', ...c], 0]
};

// Fichas de cada tiempo: fórmulas, uso y señales. Para añadir un tiempo: agrega su constructor arriba y su ficha aquí.
export const TENSES = [
  {id: 'present_simple', group: 'Presente', name: 'Presente simple', ex: 'play', use: 'Hábitos, rutinas, verdades generales y horarios.', signals: 'always, usually, often, every day, never',
    formula: {aff: 'S + V (he/she/it: V + s/es)', neg: 'S + do/does + not + V', q: 'Do/Does + S + V ?'}},
  {id: 'present_continuous', group: 'Presente', name: 'Presente continuo', ex: 'work', use: 'Acciones que ocurren ahora o de forma temporal.', signals: 'now, right now, at the moment, today',
    formula: {aff: 'S + am/is/are + V-ing', neg: 'S + am/is/are + not + V-ing', q: 'Am/Is/Are + S + V-ing ?'}},
  {id: 'present_perfect', group: 'Presente', name: 'Presente perfecto', ex: 'finish', use: 'Experiencias y acciones pasadas con relevancia en el presente.', signals: 'already, yet, ever, never, just, since, for',
    formula: {aff: 'S + have/has + V3', neg: 'S + have/has + not + V3', q: 'Have/Has + S + V3 ?'}},
  {id: 'present_perfect_continuous', group: 'Presente', name: 'Presente perfecto continuo', ex: 'study', use: 'Acción que empezó en el pasado y continúa hasta ahora.', signals: 'for, since, all day, lately',
    formula: {aff: 'S + have/has + been + V-ing', neg: 'S + have/has + not + been + V-ing', q: 'Have/Has + S + been + V-ing ?'}},
  {id: 'past_simple', group: 'Pasado', name: 'Pasado simple', ex: 'visit', use: 'Acciones terminadas en un momento del pasado.', signals: 'yesterday, last week, ago, in 2020',
    formula: {aff: 'S + V2 (pasado)', neg: 'S + did + not + V', q: 'Did + S + V ?'}},
  {id: 'past_continuous', group: 'Pasado', name: 'Pasado continuo', ex: 'watch', use: 'Acción en progreso en un momento del pasado.', signals: 'while, when, at 8 pm yesterday',
    formula: {aff: 'S + was/were + V-ing', neg: 'S + was/were + not + V-ing', q: 'Was/Were + S + V-ing ?'}},
  {id: 'past_perfect', group: 'Pasado', name: 'Pasado perfecto', ex: 'arrive', use: 'Acción anterior a otra acción del pasado.', signals: 'before, after, already, by the time',
    formula: {aff: 'S + had + V3', neg: 'S + had + not + V3', q: 'Had + S + V3 ?'}},
  {id: 'future_will', group: 'Futuro', name: 'Futuro con will', ex: 'help', use: 'Decisiones espontáneas, predicciones y promesas.', signals: 'tomorrow, soon, next week, probably',
    formula: {aff: 'S + will + V', neg: 'S + will + not + V', q: 'Will + S + V ?'}},
  {id: 'future_going', group: 'Futuro', name: 'Futuro con going to', ex: 'travel', use: 'Planes e intenciones; predicciones con evidencia.', signals: 'tonight, next year, soon',
    formula: {aff: 'S + am/is/are + going to + V', neg: 'S + am/is/are + not + going to + V', q: 'Am/Is/Are + S + going to + V ?'}},
  {id: 'future_continuous', group: 'Futuro', name: 'Futuro continuo', ex: 'work', use: 'Acción en progreso en un momento futuro.', signals: 'this time tomorrow, at 5 pm tomorrow',
    formula: {aff: 'S + will be + V-ing', neg: 'S + will not be + V-ing', q: 'Will + S + be + V-ing ?'}},
  {id: 'future_perfect', group: 'Futuro', name: 'Futuro perfecto', ex: 'finish', use: 'Acción que estará terminada antes de un momento futuro.', signals: 'by tomorrow, by 2030, by the time',
    formula: {aff: 'S + will have + V3', neg: 'S + will not have + V3', q: 'Will + S + have + V3 ?'}},
  {id: 'be_present', group: 'Verbo to be', name: 'To be: presente', ex: 'be', use: 'Ser o estar: identidad, estado, lugar, profesión.', signals: 'now, today, always',
    formula: {aff: 'S + am/is/are + complemento', neg: 'S + am/is/are + not + complemento', q: 'Am/Is/Are + S + complemento ?'}},
  {id: 'be_past', group: 'Verbo to be', name: 'To be: pasado', ex: 'be', use: 'Ser o estar en el pasado.', signals: 'yesterday, last night, ago',
    formula: {aff: 'S + was/were + complemento', neg: 'S + was/were + not + complemento', q: 'Was/Were + S + complemento ?'}},
  {id: 'be_future', group: 'Verbo to be', name: 'To be: futuro', ex: 'be', use: 'Ser o estar en el futuro.', signals: 'tomorrow, next week, soon',
    formula: {aff: 'S + will be + complemento', neg: 'S + will not be + complemento', q: 'Will + S + be + complemento ?'}}
];
export const tenseById = id => TENSES.find(t => t.id === id);

// Construye una oración. m = 'aff' (afirmativa) | 'neg' (negativa) | 'q' (pregunta).
export function make(id, s, verbEn, m = 'aff', comp = 'happy') {
  let t, a;
  if (id.startsWith('be_')) { [t, a] = BE[id](s, String(comp).split(' '), m); }
  else { const f = verbForms(verbEn); [t, a] = BUILD[id](s, f, m); if (f.r) t = [...t, ...f.r.split(' ')]; }
  t = t.map((w, i) => i === 0 ? w[0].toUpperCase() + w.slice(1) : w);
  return {tokens: t, auxIdx: a, aux: a >= 0 ? t[a] : null, text: t.join(' ') + (m === 'q' ? '?' : '.')};
}
