import {$, esc, clean} from '../core/utils.js';
import {state, addT} from '../core/state.js';
import {MODE_LABEL} from './g-common.js';
import {pickRound, clue} from './g-round.js';
import {G, info, progress, endGame} from './engine.js';

const CONTR = [["won't", 'will not'], ["can't", 'cannot'], ["don't", 'do not'], ["doesn't", 'does not'], ["didn't", 'did not'], ["isn't", 'is not'], ["aren't", 'are not'], ["wasn't", 'was not'], ["weren't", 'were not'], ["haven't", 'have not'], ["hasn't", 'has not'], ["hadn't", 'had not']];
// Normaliza una respuesta: acepta contracciones (isn't = is not) y no exige mayúsculas ni puntuación.
export const normAns = s => { let x = String(s || '').toLowerCase().replace(/[\u2019`]/g, "'"); CONTR.forEach(([a, b]) => { x = x.split(a).join(b); }); return x.replace(/[.?!,]/g, '').trim().replace(/\s+/g, ' '); };

export function run() {
  const P = state.preset || {}, N = state.cfg.rounds; let i = 0, score = 0, ok = 0;
  (function next() {
    if (i >= N) return endGame('Conjugador', score, `${ok} de ${N} correctas`);
    const q = pickRound(P, false);
    if (!q) return endGame('Conjugador', score, 'No hay tiempos habilitados.');
    state.curW = q.be ? null : q.w;
    info(`${i + 1}/${N} · ⭐${score}`);
    G().innerHTML = progress(i, N) + `<div class='mut center'>${esc(q.t.name)} · ${MODE_LABEL[q.m]}</div><div class='big'>${esc(clue(q))}</div><div class='mut center'>${esc(q.w.es)}</div>
      <div class='formula' id='hint' style='display:none'>${esc(q.t.formula[q.m])}</div>
      <input id='cIn' autocomplete='off' autocapitalize='off' placeholder='Escribe la oración completa'><div class='msg' id='cMsg'></div>
      <div class='row' style='margin-top:10px'><button id='cGo'>Comprobar</button><button class='sec' id='cHint'>💡 Ver fórmula</button></div>`;
    const inp = $('#cIn'); inp.focus();
    $('#cHint').onclick = () => { $('#hint').style.display = 'block'; };
    const go = () => {
      if (inp.disabled) return; inp.disabled = true;
      const good = normAns(inp.value) === normAns(q.r.text);
      if (good) { score += 10; ok++; }
      $('#hint').style.display = 'block';
      $('#cMsg').className = 'msg ' + (good ? 'o' : 'e');
      $('#cMsg').textContent = good ? '¡Correcto!' : 'Correcta: ' + q.r.text;
      i++; addT(setTimeout(next, good ? 1300 : 2600));
    };
    $('#cGo').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
  })();
}
