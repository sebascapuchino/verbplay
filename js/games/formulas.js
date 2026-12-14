import {$, esc, shuffle, rnd} from '../core/utils.js';
import {state} from '../core/state.js';
import {track} from '../core/stats.js';
import {G, info, progress, endGame} from './engine.js';
import {verbsPool, enabledTenses, MODE_LABEL} from './g-common.js';
import {SUBJECTS, COMPLEMENTS, make} from '../grammar/tenses.js';

// Fórmula del tiempo: se da el tiempo y el tipo de oración; el estudiante arma la fórmula con bloques (S + auxiliar + verbo...).
// Las fórmulas salen de las fichas de js/grammar/tenses.js, así que siempre coinciden con lo que se enseña en Gramática.
const parts = f => f.replace(/\s*\([^)]*\)/g, '').replace(/\s*\?$/, '').split(' + ').map(x => x.trim());
const words = s => s.toLowerCase().split(/[\s/]+/);
const EXTRA = ['do/does', 'did', 'will', 'am/is/are', 'have/has', 'had', 'been', 'be', 'not', 'V-ing', 'V2', 'V3', 'going to'];
const distractors = tokens => {
  const used = new Set(tokens.flatMap(words));
  return shuffle(EXTRA.filter(x => !words(x).some(w => used.has(w)))).slice(0, 2);
};

export function run() {
  const verbs = verbsPool(), N = state.cfg.rounds;
  let i = 0, score = 0, ok = 0;
  (function next() {
    if (i >= N) return endGame('Fórmula del tiempo', score, `${ok} de ${N} correctas`);
    const isBe = Math.random() < .3, t = rnd(enabledTenses(isBe ? 'be' : 'verb')), m = rnd(['aff', 'neg', 'q']);
    const w = isBe || !verbs.length ? null : rnd(verbs), tokens = parts(t.formula[m]), answer = tokens.join(' + ');
    const bank = shuffle([...tokens, ...distractors(tokens)]), chosen = [];
    let done = false;
    state.curW = w; info(`${i + 1}/${N} · ⭐${score}`);
    G().innerHTML = progress(i, N)
      + `<div class='row center'><span class='tag'>${esc(t.name)}</span><span class='tag'>${MODE_LABEL[m]}</span></div>`
      + `<p class='center'>Arma la fórmula de la oración <b>${MODE_LABEL[m]}</b> en <b>${esc(t.name)}</b>.</p>`
      + `<p class='mut center'>S = sujeto · V = verbo base · V-ing = gerundio · V2 = pasado · V3 = participio</p>`
      + `<div id='built' class='row' style='min-height:60px;margin:14px 0;padding:10px;border:2px dashed var(--line);border-radius:14px'></div>`
      + `<div id='bank' class='row center'></div><div class='msg center' id='fMsg' role='status'></div>`
      + `<div class='row center' style='margin-top:10px'><button class='sec' id='fClr'>Borrar</button><button id='fGo'>Comprobar</button></div>`;
    const draw = () => {
      $('#built').innerHTML = chosen.length ? chosen.map((k, p) => `<button class='sec' data-r='${p}' ${done ? 'disabled' : ''}>${esc(bank[k])}</button>`).join('') : `<span class='mut'>Toca los bloques en orden. Toca uno de arriba para quitarlo.</span>`;
      $('#bank').innerHTML = bank.map((b, k) => chosen.includes(k) ? '' : `<button class='sec' data-k='${k}' ${done ? 'disabled' : ''}>${esc(b)}</button>`).join('');
      $('#bank').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (!done) { chosen.push(+b.dataset.k); draw(); } });
      $('#built').querySelectorAll('[data-r]').forEach(b => b.onclick = () => { if (!done) { chosen.splice(+b.dataset.r, 1); draw(); } });
    };
    draw();
    $('#fClr').onclick = () => { if (!done) { chosen.length = 0; draw(); } };
    $('#fGo').onclick = () => {
      if (done) { i++; next(); return; }
      if (!chosen.length) { $('#fMsg').className = 'msg e center'; $('#fMsg').textContent = 'Toca los bloques en el orden de la fórmula.'; return; }
      done = true;
      const good = chosen.map(k => bank[k]).join(' + ') === answer;
      track(good, {tense: t.id, mode: m});
      if (good) { score += 10; ok++; }
      const ex = make(t.id, rnd(SUBJECTS).en, isBe || !w ? (isBe ? 'be' : 'play') : w.en, m, rnd(COMPLEMENTS)).text;
      $('#fMsg').className = 'msg center ' + (good ? 'o' : 'e');
      $('#fMsg').innerHTML = (good ? '¡Correcto! ' : 'La fórmula es: ') + `<b>${esc(t.formula[m])}</b><br>Ejemplo: <b>${esc(ex)}</b><br><span class='mut'>Se usa para: ${esc(t.use)}</span>`;
      $('#fGo').textContent = i + 1 >= N ? 'Terminar' : 'Siguiente';
      $('#fClr').disabled = true; draw();
    };
  })();
}
