import {esc, shuffle} from '../core/utils.js';
import {state} from '../core/state.js';
import {pool, uniq} from '../core/words.js';
import {record, wid} from '../core/mastery.js';
import {G, info, progress, endGame, afterAnswer} from './engine.js';

const ABC = 'abcdefghijklmnopqrstuvwxyz'.split(''), VOW = 'aeiou'.split('');
export function run() {
  const qs = uniq(pool().filter(w => /^[a-z]{3,}$/i.test(w.en)), state.cfg.rounds), N = qs.length; let i = 0, score = 0, ok = 0;
  (function next() {
    if (i >= N) return endGame('Letra que falta', score, `${ok} de ${N} correctas`);
    const w = qs[i]; state.curW = w; const word = w.en.toLowerCase(), k = Math.floor(Math.random() * word.length), right = word[k];
    const shown = [...word].map((ch, j) => j === k ? '_' : ch).join(' ');
    const same = (VOW.includes(right) ? VOW : ABC.filter(c => !VOW.includes(c))).filter(c => c !== right);
    const others = ABC.filter(c => c !== right && !same.includes(c));
    const opts = shuffle([right, ...[...shuffle(same).slice(0, 3), ...shuffle(others)].slice(0, 4)]);
    info(`${i + 1}/${N} · ⭐${score}`);
    G().innerHTML = progress(i, N) + `<div class='mut center'>Pista: ${esc(w.es)}</div><div class='big' style='letter-spacing:.2em'>${shown}</div><div class='opts five'>${opts.map(o => `<button data-o='${o}'>${o}</button>`).join('')}</div><div class='msg center' id='mMsg'></div>`;
    G().querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      const good = b.dataset.o === right;
      record(wid(w), good);
      G().querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (x.dataset.o === right) x.classList.add('right'); });
      if (good) { score += 10; ok++; } else { b.classList.add('wrong'); const m = G().querySelector('#mMsg'); m.className = 'msg e center'; m.innerHTML = `Era: <b>${esc(word)}</b>`; }
      i++; afterAnswer(good, next, 1000, i >= N);
    });
  })();
}
