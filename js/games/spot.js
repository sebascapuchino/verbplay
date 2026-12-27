import {esc, shuffle, cap} from '../core/utils.js';
import {state} from '../core/state.js';
import {track} from '../core/stats.js';
import {record, gid} from '../core/mastery.js';
import {verbForms} from '../grammar/conjugator.js';
import {is3} from '../grammar/tenses.js';
import {MODE_LABEL} from './g-common.js';
import {pickRound} from './g-round.js';
import {G, info, progress, endGame, afterAnswer} from './engine.js';

// Cambios que siempre producen un error (en el mismo tiempo, el auxiliar correcto es único).
const ALT = {am: ['is', 'are'], is: ['are', 'am'], are: ['is', 'am'], was: ['were'], were: ['was'], do: ['does'], does: ['do'], have: ['has'], has: ['have']};

// [forma correcta, forma errónea] del verbo principal según el tiempo.
function verbPair(id, s, m, f) {
  if (id === 'present_simple') return m === 'aff' ? (is3(s) ? [f.third, f.b] : [f.b, f.third]) : [f.b, f.third];
  if (id === 'past_simple') return m === 'aff' ? [f.past, f.b + (/e$/.test(f.b) ? 'd' : 'ed')] : [f.b, f.past];
  if (/continuous$/.test(id)) return [f.ing, f.b];
  if (/perfect$/.test(id)) return [f.part, f.b];
  if (id === 'future_will' || id === 'future_going') return [f.b, f.third];
  return null;
}

const fix = (tokens, m) => tokens.map((w, i) => { const x = w === 'I' ? 'I' : w.toLowerCase(); return i === 0 ? cap(x) : x; }).join(' ') + (m === 'q' ? '?' : '.');

function errors(q) {
  const {r, t, s, m, w} = q, T = r.tokens.map(String), out = [];
  if (r.auxIdx >= 0 && ALT[r.aux.toLowerCase()]) ALT[r.aux.toLowerCase()].forEach(a => { const x = [...T]; x[r.auxIdx] = a; out.push(x); });
  if (!q.be) {
    const f = verbForms(w.en), vp = verbPair(t.id, s, m, f);
    if (vp && vp[0] !== vp[1]) {
      const rest = f.r ? f.r.split(' ').length : 0; let k = -1;
      for (let j = T.length - rest - 1; j > 0; j--) if (T[j].toLowerCase() === vp[0]) { k = j; break; }
      if (k > 0 && k !== r.auxIdx) { const x = [...T]; x[k] = vp[1]; out.push(x); }
    }
  }
  if (m === 'q') { const x = [...T]; [x[0], x[1]] = [x[1], x[0]]; out.push(x); }
  if (m === 'neg' && r.auxIdx >= 0 && T[r.auxIdx + 1] === 'not') { const x = [...T]; [x[r.auxIdx], x[r.auxIdx + 1]] = [x[r.auxIdx + 1], x[r.auxIdx]]; out.push(x); }
  return out;
}

export function run() {
  const P = state.preset || {}, N = state.cfg.rounds; let i = 0, score = 0, ok = 0;
  (function next() {
    if (i >= N) return endGame('¿Cuál es correcta?', score, `${ok} de ${N} correctas`);
    let q = null, wrong = [];
    for (let n = 0; n < 30; n++) {
      q = pickRound(P, false); if (!q) break;
      const good = fix(q.r.tokens, q.m);
      wrong = [...new Set(errors(q).map(x => fix(x, q.m)))].filter(x => x !== good);
      if (wrong.length >= 2) break;
    }
    if (!q || wrong.length < 2) return endGame('¿Cuál es correcta?', score, 'No se pudieron generar preguntas con los tiempos habilitados.');
    state.curW = q.be ? null : q.w;
    const good = fix(q.r.tokens, q.m), opts = shuffle([good, ...shuffle(wrong).slice(0, 2)]);
    info(`${i + 1}/${N} · ⭐${score}`);
    G().innerHTML = progress(i, N) + `<div class='mut center'>${esc(q.t.name)} · ${MODE_LABEL[q.m]}</div><div class='big' style='font-size:1.3rem'>¿Cuál oración está bien escrita?</div>
      <div class='opts'>${opts.map(o => `<button data-o='${esc(o)}'>${esc(o)}</button>`).join('')}</div><div class='formula' id='fx' style='display:none'>${esc(q.t.formula[q.m])}</div>`;
    G().querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      const hit = b.dataset.o === good;
      track(hit, {tense: q.t.id, mode: q.m});
      record(gid(q.t.id, q.m), hit);
      G().querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (x.dataset.o === good) x.classList.add('right'); });
      if (hit) { score += 10; ok++; } else b.classList.add('wrong');
      document.getElementById('fx').style.display = 'block';
      i++; afterAnswer(hit, next, 2000, i >= N);
    });
  })();
}
