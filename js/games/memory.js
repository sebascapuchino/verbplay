import {$, esc, shuffle, fmt} from '../core/utils.js';
import {state, addT} from '../core/state.js';
import {pool, uniq} from '../core/words.js';
import {G, info, endGame} from './engine.js';

export function run() {
  G().innerHTML = `<h3>Elige la dificultad</h3><div class='row'>${[2, 3, 4, 5, 6, 7, 8].map(n => `<button data-n='${n}'>${n}×${n}</button>`).join('')}</div><p class='mut'>Los tableros impares (3×3, 5×5, 7×7) llevan una carta comodín ⭐ sin pareja.</p>`;
  G().querySelectorAll('[data-n]').forEach(b => b.onclick = () => start(+b.dataset.n));
}
function start(n) {
  const total = n * n, pairs = Math.floor(total / 2), ws = uniq(pool(), pairs);
  if (ws.length < pairs) { G().innerHTML = `<p>Se necesitan ${pairs} palabras distintas en esta carpeta y hay ${ws.length}. Elige un tablero menor o cambia «Practicar con».</p><button id='bk'>Volver</button>`; $('#bk').onclick = run; return; }
  let cards = []; ws.forEach((w, k) => { cards.push({k, t: w.es, w}); cards.push({k, t: w.en, w}); });
  cards = shuffle(cards);
  if (total % 2) cards.splice(Math.floor(total / 2), 0, {joker: true});
  const fs = n <= 3 ? '1.1rem' : n <= 5 ? '.85rem' : n <= 6 ? '.7rem' : '.55rem';
  G().innerHTML = `<div class='mem' style='grid-template-columns:repeat(${n},1fr);font-size:${fs}'>${cards.map((c, i) => `<div class='cardm ${c.joker ? 'j' : ''}' data-i='${i}'>${c.joker ? '⭐' : esc(c.t)}</div>`).join('')}</div>`;
  let sel = [], moves = 0, found = 0, secs = 0, lock = false;
  const upd = () => info(`⏱ ${fmt(secs)} · ${moves} mov.`);
  upd(); addT(setInterval(() => { secs++; upd(); }, 1000));
  G().querySelectorAll('.cardm').forEach(el => el.onclick = () => {
    const c = cards[+el.dataset.i];
    if (lock || c.joker || el.classList.contains('f') || el.classList.contains('m')) return;
    el.classList.add('f'); sel.push(el); state.curW = c.w;
    if (sel.length === 2) {
      moves++; upd(); const [a, b] = sel.map(x => cards[+x.dataset.i]);
      if (a.k === b.k) {
        sel.forEach(x => { x.classList.remove('f'); x.classList.add('m'); }); found++; sel = [];
        if (found === pairs) { const p = Math.max(10, pairs * 8 - moves + Math.max(0, pairs * 6 - secs)); addT(setTimeout(() => endGame('¡Memoria completada!', p, `${moves} movimientos · ${fmt(secs)}`), 500)); }
      } else { lock = true; addT(setTimeout(() => { sel.forEach(x => x.classList.remove('f')); sel = []; lock = false; }, 800)); }
    }
  });
}
