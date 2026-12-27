import {$, esc, shuffle} from '../core/utils.js';
import {state} from '../core/state.js';
import {track} from '../core/stats.js';
import {record, cid, gid} from '../core/mastery.js';
import {MODE_LABEL} from './g-common.js';
import {pickRound, clue} from './g-round.js';
import {G, info, progress, endGame, afterAnswer} from './engine.js';

const low = w => w === 'I' ? 'I' : w.toLowerCase();

// El jugador ordena las palabras siguiendo la fórmula del tiempo.
export function run() {
  const P = state.preset || {}, N = state.cfg.rounds; let i = 0, score = 0, ok = 0;
  (function next() {
    if (i >= N) return endGame('Arma la oración', score, `${ok} de ${N} correctas`);
    const q = pickRound(P, false);
    if (!q) return endGame('Arma la oración', score, 'No hay tiempos habilitados.');
    state.curW = q.be ? null : q.w;
    const target = q.r.tokens.map(low), tiles = shuffle(target.map((w, k) => ({w, k}))); let chosen = [], done = false;
    info(`${i + 1}/${N} · ⭐${score}`);
    G().innerHTML = progress(i, N) + `<div class='mut center'>${esc(q.t.name)} · ${MODE_LABEL[q.m]}</div><div class='big' style='font-size:1.4rem'>${esc(clue(q))} <small class='mut'>${q.be ? '' : '(' + esc(q.w.es) + ')'}</small></div>
      <div class='formula'>${esc(q.t.formula[q.m])}</div><div class='slot' id='slot'></div><div class='tiles' id='tiles'></div>
      <div class='row'><button class='sec' id='bUndo'>↩ Deshacer</button><button id='bChk'>Comprobar</button></div><div class='msg' id='bMsg'></div>`;
    const paint = () => {
      $('#slot').innerHTML = chosen.length ? chosen.map((t, j) => `<span data-j='${j}' style='cursor:pointer'>${esc(t.w)}</span>`).join('') : "<small class='mut'>Toca las palabras en orden</small>";
      $('#tiles').innerHTML = tiles.filter(t => !chosen.includes(t)).map(t => `<button data-k='${t.k}'>${esc(t.w)}</button>`).join('');
      $('#slot').querySelectorAll('[data-j]').forEach(s => s.onclick = () => { if (done) return; chosen.splice(+s.dataset.j, 1); paint(); });
      $('#tiles').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (done) return; chosen.push(tiles.find(t => t.k === +b.dataset.k)); paint(); });
    };
    paint();
    $('#bUndo').onclick = () => { if (!done) { chosen.pop(); paint(); } };
    $('#bChk').onclick = () => {
      if (done) return;
      if (chosen.length < target.length) { $('#bMsg').className = 'msg e'; $('#bMsg').textContent = 'Faltan palabras por colocar.'; return; }
      done = true;
      const good = chosen.map(t => t.w).join(' ') === target.join(' ');
      track(good, {tense: q.t.id, mode: q.m});
      record(gid(q.t.id, q.m), good); if (!q.be) record(cid(q.w.en), good);
      if (good) { score += 10; ok++; }
      $('#bMsg').className = 'msg ' + (good ? 'o' : 'e');
      $('#bMsg').textContent = good ? '¡Correcto!' : 'Correcta: ' + q.r.text;
      i++; afterAnswer(good, next, 1300, i >= N);
    };
  })();
}
