import {$, esc, rnd} from '../core/utils.js';
import {state} from '../core/state.js';
import {track} from '../core/stats.js';
import {record, cid, gid} from '../core/mastery.js';
import {G, info, progress, endGame, afterAnswer} from './engine.js';
import {verbsPool, enabledTenses, MODE_LABEL} from './g-common.js';
import {SUBJECTS, make} from '../grammar/tenses.js';
import {base} from '../grammar/conjugator.js';
import {contract} from '../grammar/contractions.js';

const plain = s => String(s).toLowerCase().replace(/[’‘`]/g, `'`).replace(/[?.!,]/g, '').replace(/\s+/g, ' ').trim();

// Conjugador: escribe la oración completa según el sujeto, el verbo, el tiempo y el tipo. Acepta forma completa o contraída.
export function run() {
  const verbs = verbsPool(), tenses = enabledTenses('verb'), N = state.cfg.rounds;
  if (verbs.length < 3) { G().innerHTML = `<p class='mut'>Esta carpeta tiene muy pocos verbos. Cambia «Practicar con».</p>`; return; }
  let i = 0, score = 0, ok = 0;
  (function next() {
    if (i >= N) return endGame('Conjugador', score, `${ok} de ${N} correctas`);
    const w = rnd(verbs), s = rnd(SUBJECTS).en, t = rnd(tenses), m = rnd(['aff', 'neg', 'q']);
    const sol = make(t.id, s, w.en, m), short = contract(sol.tokens).join(' '), okSet = new Set([plain(sol.text), plain(short)]);
    state.curW = w; info(`${i + 1}/${N} · ⭐${score}`);
    G().innerHTML = progress(i, N)
      + `<div class='row center'><span class='tag'>${esc(t.group)}</span><span class='tag'>${esc(t.name)}</span><span class='tag'>${MODE_LABEL[m]}</span></div>`
      + `<div class='big'>${esc(s)} + ${esc(base(w.en))}</div><div class='mut center'>${esc(w.es)}</div>`
      + `<input id='cIn' autocomplete='off' autocapitalize='off' placeholder='Escribe la oración completa'><div class='msg' id='cMsg'></div>`
      + `<div class='row' style='margin-top:10px'><button id='cGo'>Comprobar</button></div>`;
    const inp = $('#cIn'); inp.focus();
    const go = () => {
      if (inp.disabled) return; inp.disabled = true;
      const good = okSet.has(plain(inp.value));
      track(good, {tense: t.id, mode: m});
      record(cid(w.en), good); record(gid(t.id, m), good);
      if (good) { score += 10; ok++; }
      $('#cMsg').className = 'msg ' + (good ? 'o' : 'e');
      $('#cMsg').innerHTML = (good ? '¡Correcto! ' : 'Era: ') + `<b>${esc(sol.text)}</b> <span class='mut'>(${esc(short)}) · ${esc(t.formula[m])}</span>`;
      i++; afterAnswer(good, next, 1600, i >= N);
    };
    $('#cGo').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
  })();
}
