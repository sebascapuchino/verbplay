import {esc, shuffle, cap} from '../core/utils.js';
import {state, addT} from '../core/state.js';
import {MODE_LABEL} from './g-common.js';
import {pickRound} from './g-round.js';
import {G, info, progress, endGame} from './engine.js';

// Auxiliares parecidos que sirven de distractores.
const REL = {do: ['does', 'did'], does: ['do', 'did'], did: ['do', 'does'], am: ['is', 'are'], is: ['are', 'am'], are: ['is', 'am'], was: ['were', 'is'], were: ['was', 'are'], have: ['has', 'had'], has: ['have', 'had'], had: ['has', 'have'], will: ['would', 'do']};

export function run() {
  const P = state.preset || {}, N = state.cfg.rounds; let i = 0, score = 0, ok = 0;
  (function next() {
    if (i >= N) return endGame('Auxiliares y to be', score, `${ok} de ${N} correctas`);
    const q = pickRound(P, true);
    if (!q) return endGame('Auxiliares y to be', score, 'No hay tiempos con auxiliar habilitados.');
    state.curW = q.be ? null : q.w;
    const r = q.r, aux = r.aux.toLowerCase();
    const opts = shuffle([...new Set([aux, ...(REL[aux] || ['do', 'does']), 'will'])].slice(0, 4).concat([]));
    if (!opts.includes(aux)) opts[0] = aux;
    const blank = r.tokens.map((w, k) => k === r.auxIdx ? '_____' : w).join(' ') + r.text.slice(-1);
    info(`${i + 1}/${N} · ⭐${score}`);
    G().innerHTML = progress(i, N) + `<div class='mut center'>${esc(q.t.name)} · ${MODE_LABEL[q.m]}</div><div class='big'>${esc(blank)}</div><div class='mut center'>${q.be ? 'ser / estar' : esc(q.w.es)}</div>
      <div class='opts'>${opts.map(o => `<button data-o='${o}'>${esc(r.auxIdx === 0 ? cap(o) : o)}</button>`).join('')}</div><div class='formula' id='fx' style='display:none'>${esc(q.t.formula[q.m])}</div>`;
    G().querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      G().querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (x.dataset.o === aux) x.classList.add('right'); });
      if (b.dataset.o === aux) { score += 10; ok++; } else b.classList.add('wrong');
      document.getElementById('fx').style.display = 'block';
      i++; addT(setTimeout(next, 1900));
    });
  })();
}
