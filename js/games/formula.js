import {$, esc, shuffle, rnd} from '../core/utils.js';
import {state} from '../core/state.js';
import {track} from '../core/stats.js';
import {record, cid, gid} from '../core/mastery.js';
import {G, info, progress, endGame, afterAnswer} from './engine.js';
import {verbsPool, enabledTenses, MODE_LABEL} from './g-common.js';
import {SUBJECTS, COMPLEMENTS, make} from '../grammar/tenses.js';
import {base} from '../grammar/conjugator.js';

const show = x => x === 'I' ? x : x.toLowerCase();

// Arma la oración: ordena las palabras siguiendo la fórmula del tiempo (sujeto + auxiliar + verbo...).
export function run() {
  const verbs = verbsPool(), N = state.cfg.rounds;
  if (verbs.length < 3) { G().innerHTML = `<p class='mut'>Esta carpeta tiene muy pocos verbos. Cambia «Practicar con».</p>`; return; }
  let i = 0, score = 0, ok = 0;
  (function next() {
    if (i >= N) return endGame('Arma la oración', score, `${ok} de ${N} correctas`);
    const isBe = Math.random() < .35, t = rnd(enabledTenses(isBe ? 'be' : 'verb')), m = rnd(['aff', 'neg', 'q']);
    const w = isBe ? null : rnd(verbs), sol = make(t.id, rnd(SUBJECTS).en, isBe ? 'be' : w.en, m, rnd(COMPLEMENTS));
    const words = sol.tokens.map(show), bank = shuffle(words.map((x, k) => ({x, k}))), chosen = [];
    let done = false;
    state.curW = w; info(`${i + 1}/${N} · ⭐${score}`);
    G().innerHTML = progress(i, N)
      + `<div class='row center'><span class='tag'>${esc(t.name)}</span><span class='tag'>${MODE_LABEL[m]}</span></div>`
      + `<div class='formula'>${esc(t.formula[m])}</div>`
      + `<div class='mut center'>${isBe ? 'Verbo to be' : `Verbo: ${esc(base(w.en))} (${esc(w.es)})`}</div>`
      + `<div id='built' class='row' style='min-height:56px;margin:14px 0;padding:10px;border:2px dashed #2f3868;border-radius:12px'></div>`
      + `<div id='bank' class='row center'></div><div class='msg center' id='fMsg'></div>`
      + `<div class='row center' style='margin-top:10px'><button class='sec' id='fClr'>Borrar</button><button id='fGo'>Comprobar</button></div>`;
    const draw = () => {
      $('#built').innerHTML = chosen.map(k => `<span class='tag'>${esc(bank[k].x)}</span>`).join('');
      $('#bank').innerHTML = bank.map((b, k) => chosen.includes(k) ? '' : `<button class='sec' data-k='${k}'>${esc(b.x)}</button>`).join('');
      $('#bank').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (!done) { chosen.push(+b.dataset.k); draw(); } });
    };
    draw();
    $('#fClr').onclick = () => { if (!done) { chosen.length = 0; draw(); } };
    $('#fGo').onclick = () => {
      if (done) return;
      if (chosen.length < bank.length) { $('#fMsg').className = 'msg e center'; $('#fMsg').textContent = 'Usa todas las palabras.'; return; }
      done = true;
      const good = chosen.map(k => bank[k].x).join(' ') === words.join(' ');
      track(good, {tense: t.id, mode: m});
      record(gid(t.id, m), good); if (w) record(cid(w.en), good);
      if (good) { score += 10; ok++; }
      $('#fMsg').className = 'msg center ' + (good ? 'o' : 'e');
      $('#fMsg').innerHTML = (good ? '¡Correcto! ' : 'Era: ') + `<b>${esc(sol.text)}</b>`;
      i++; afterAnswer(good, next, 1300, i >= N);
    };
  })();
}
