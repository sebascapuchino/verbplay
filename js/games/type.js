import {$, esc, clean} from '../core/utils.js';
import {state} from '../core/state.js';
import {pool, uniq, answers} from '../core/words.js';
import {record, wid} from '../core/mastery.js';
import {G, info, progress, endGame, afterAnswer} from './engine.js';

export function run() {
  const qs = uniq(pool(), state.cfg.rounds), N = qs.length; let i = 0, score = 0, ok = 0;
  (function next() {
    if (i >= N) return endGame('Palabra arriba', score, `${ok} de ${N} correctas`);
    const w = qs[i]; state.curW = w;
    const dir = Math.random() < .5, q = dir ? w.es : w.en, okSet = answers(q, dir);
    info(`${i + 1}/${N} · ⭐${score}`);
    G().innerHTML = progress(i, N) + `<div class='mut center'>Escribe la traducción en ${dir ? 'inglés' : 'español'}</div><div class='big'>${esc(q)}</div><input id='tIn' autocomplete='off' autocapitalize='off' placeholder='Tu respuesta'><div class='msg' id='tMsg'></div><div class='row' style='margin-top:10px'><button id='tGo'>Responder</button></div>`;
    const inp = $('#tIn'); inp.focus();
    const go = () => {
      if (inp.disabled) return; inp.disabled = true;
      const good = okSet.has(clean(inp.value));
      record(wid(w), good);
      if (good) { score += 10; ok++; }
      $('#tMsg').className = 'msg ' + (good ? 'o' : 'e'); $('#tMsg').textContent = good ? '¡Correcto!' : 'Era: ' + [...okSet].join(' / ');
      i++; afterAnswer(good, next, 1100, i >= N);
    };
    $('#tGo').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
  })();
}
