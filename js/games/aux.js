import {esc, shuffle, rnd} from '../core/utils.js';
import {state} from '../core/state.js';
import {track} from '../core/stats.js';
import {record, gid} from '../core/mastery.js';
import {G, info, progress, endGame, afterAnswer} from './engine.js';
import {verbsPool, enabledTenses, MODE_LABEL} from './g-common.js';
import {SUBJECTS, COMPLEMENTS, make} from '../grammar/tenses.js';

// Familias de auxiliares que suelen confundirse (do/does, am/is/are...). Para agregar una, suma un arreglo aquí.
const FAM = [['do', 'does', 'did'], ['am', 'is', 'are', 'was', 'were'], ['have', 'has', 'had'], ['will', 'do', 'does']];
const ALL = [...new Set(FAM.flat())];

// Auxiliares y to be: completa la oración con el auxiliar correcto.
export function run() {
  const verbs = verbsPool(), N = state.cfg.rounds;
  if (verbs.length < 3) { G().innerHTML = `<p class='mut'>Esta carpeta tiene muy pocos verbos. Cambia «Practicar con».</p>`; return; }
  let i = 0, score = 0, ok = 0;
  (function next() {
    if (i >= N) return endGame('Auxiliares y to be', score, `${ok} de ${N} correctas`);
    let sol, t, m, w = null;
    for (let k = 0; k < 40; k++) {
      const isBe = Math.random() < .4;
      t = rnd(enabledTenses(isBe ? 'be' : 'verb')); m = rnd(['aff', 'neg', 'q']); w = isBe ? null : rnd(verbs);
      sol = make(t.id, rnd(SUBJECTS).en, isBe ? 'be' : w.en, m, rnd(COMPLEMENTS));
      if (sol.auxIdx >= 0) break;
    }
    if (sol.auxIdx < 0) { i++; return next(); }
    const ans = sol.aux.toLowerCase(), fam = FAM.find(f => f.includes(ans)) || ALL;
    const d = shuffle(fam.filter(x => x !== ans));
    for (const x of shuffle(ALL)) { if (d.length >= 3) break; if (x !== ans && !d.includes(x)) d.push(x); }
    const opts = shuffle([ans, ...d.slice(0, 3)]);
    const blank = sol.tokens.map((x, k) => k === sol.auxIdx ? `<span class='tag' style='font-size:1.3rem'>_____</span>` : esc(x)).join(' ') + sol.text.slice(-1);
    state.curW = w; info(`${i + 1}/${N} · ⭐${score}`);
    G().innerHTML = progress(i, N)
      + `<div class='row center'><span class='tag'>${esc(t.name)}</span><span class='tag'>${MODE_LABEL[m]}</span></div>`
      + `<div class='big'>${blank}</div><div class='opts'>${opts.map(o => `<button data-o='${o}'>${o}</button>`).join('')}</div><div class='msg center' id='aMsg'></div>`;
    G().querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      const good = b.dataset.o === ans;
      track(good, {tense: t.id, mode: m});
      record(gid(t.id, m), good);
      G().querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (x.dataset.o === ans) x.classList.add('right'); });
      if (good) { score += 10; ok++; } else b.classList.add('wrong');
      document.querySelector('#aMsg').innerHTML = `<b>${esc(sol.text)}</b> <span class='mut'>· ${esc(t.formula[m])}</span>`;
      i++; afterAnswer(good, next, 1500, i >= N);
    });
  })();
}
