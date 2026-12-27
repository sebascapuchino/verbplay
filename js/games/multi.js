import {esc, shuffle, clean} from '../core/utils.js';
import {state} from '../core/state.js';
import {pool, uniq, answers} from '../core/words.js';
import {record, wid} from '../core/mastery.js';
import {G, info, progress, endGame, afterAnswer} from './engine.js';

export function run() {
  const qs = uniq(pool(), state.cfg.rounds), N = qs.length; let i = 0, score = 0, ok = 0;
  (function next() {
    if (i >= N) return endGame('Selección múltiple', score, `${ok} de ${N} correctas`);
    const w = qs[i]; state.curW = w;
    const dir = Math.random() < .5, q = dir ? w.es : w.en, ans = dir ? w.en : w.es, okSet = answers(q, dir), d = [];
    for (const x of shuffle(pool())) { const t = dir ? x.en : x.es; if (okSet.has(clean(t)) || d.some(y => clean(y) === clean(t))) continue; d.push(t); if (d.length === 2) break; }
    const opts = shuffle([ans, ...d]);
    info(`${i + 1}/${N} · ⭐${score}`);
    G().innerHTML = progress(i, N) + `<div class='mut center'>${dir ? 'Español → Inglés' : 'Inglés → Español'}</div><div class='big'>${esc(q)}</div><div class='opts'>${opts.map(o => `<button data-o='${esc(o)}'>${esc(o)}</button>`).join('')}</div>`;
    G().querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      const good = okSet.has(clean(b.dataset.o));
      record(wid(w), good);
      G().querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (okSet.has(clean(x.dataset.o))) x.classList.add('right'); });
      if (!good) b.classList.add('wrong'); else { score += 10; ok++; }
      i++; afterAnswer(good, next, 900, i >= N);
    });
  })();
}
