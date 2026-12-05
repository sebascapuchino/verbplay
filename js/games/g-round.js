import {state} from '../core/state.js';
import {clean, rnd} from '../core/utils.js';
import {SUBJECTS, COMPLEMENTS, tenseById, make} from '../grammar/tenses.js';
import {verbsPool, enabledTenses} from './g-common.js';

// Genera una ronda de gramática: tiempo, sujeto, tipo (afirmativa/negativa/pregunta), verbo y oración correcta.
// P.tense (opcional) fija el tiempo, por ejemplo cuando se llega desde una ficha. needAux exige que la oración tenga auxiliar.
export function pickRound(P, needAux) {
  const pool = verbsPool();
  const verbs = pool.length ? pool : state.words.filter(w => /^[a-z]{2,}$/.test(clean(w.en)) && clean(w.en) !== 'be');
  for (let n = 0; n < 40; n++) {
    const be = P.tense ? P.tense.startsWith('be_') : (Math.random() < .3 && enabledTenses('be').length > 0);
    const t = P.tense ? tenseById(P.tense) : rnd(enabledTenses(be ? 'be' : 'verb'));
    const s = rnd(SUBJECTS).en, m = rnd(['aff', 'neg', 'q']), comp = rnd(COMPLEMENTS);
    const w = be ? {en: 'be', es: 'ser / estar'} : rnd(verbs);
    const r = make(t.id, s, w.en, m, comp);
    if (needAux && r.auxIdx < 0) continue;
    return {t, s, m, w, comp, r, be};
  }
  return null;
}

// Texto del enunciado según sea to be o un verbo normal.
export const clue = q => q.be ? `${q.s} + to be + ${q.comp}` : `${q.s} + ${clean(q.w.en)}`;
