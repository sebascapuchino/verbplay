import {$, esc, shuffle, fmt} from '../core/utils.js';
import {state, addT} from '../core/state.js';
import {pool, uniq} from '../core/words.js';
import {record, wid} from '../core/mastery.js';
import {G, info, endGame} from './engine.js';

export function run() {
  const LEVELS = [2, 4, 6, 8]; let li = 0, total = 0, secs = 0, mistakes = 0;
  addT(setInterval(() => { secs++; info(`⏱ ${fmt(secs)} · Nivel ${Math.min(li + 1, LEVELS.length)}/${LEVELS.length}`); }, 1000));
  function level() {
    const ws = uniq(pool(), LEVELS[li]), n = ws.length, missed = new Set();
    const A = shuffle(ws.map((w, k) => ({k, t: w.es}))), B = shuffle(ws.map((w, k) => ({k, t: w.en})));
    let selA = null, done = 0, lvlMist = 0; const lvlStart = secs;
    G().innerHTML = `<p class='mut center'>Nivel ${li + 1}: conecta ${n} pares. Toca uno de la columna A y su pareja en la B.</p><div class='cols'><div id='colA'><b>A · Español</b>${A.map(a => `<button data-k='${a.k}'>${esc(a.t)}</button>`).join('')}</div><div id='colB'><b>B · Inglés</b>${B.map(b => `<button data-k='${b.k}'>${esc(b.t)}</button>`).join('')}</div></div>`;
    $('#colA').onclick = e => { const b = e.target.closest('button'); if (!b || b.classList.contains('m')) return; const s = $('#colA .sel'); if (s) s.classList.remove('sel'); b.classList.add('sel'); selA = b; state.curW = ws[+b.dataset.k]; };
    $('#colB').onclick = e => {
      const b = e.target.closest('button'); if (!b || b.classList.contains('m') || !selA) return;
      const k = +selA.dataset.k;
      if (b.dataset.k === selA.dataset.k) {
        if (!missed.has(k)) record(wid(ws[k]), true);
        selA.classList.remove('sel'); selA.classList.add('m'); b.classList.add('m'); selA = null; done++;
        if (done === n) {
          const p = Math.max(n, n * 5 - lvlMist * 2 + Math.max(0, n * 6 - (secs - lvlStart))); total += p; li++;
          if (li >= LEVELS.length) addT(setTimeout(() => endGame('¡Conexiones completas!', total, `${mistakes} errores · ${fmt(secs)}`), 600));
          else { G().innerHTML = `<div class='big'>✅ Nivel superado +${p}</div>`; addT(setTimeout(level, 1100)); }
        }
      } else {
        if (!missed.has(k)) { missed.add(k); record(wid(ws[k]), false); }
        mistakes++; lvlMist++; b.classList.add('wrong'); addT(setTimeout(() => b.classList.remove('wrong'), 450));
      }
    };
  }
  level();
}
