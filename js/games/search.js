import {$, esc, fmt} from '../core/utils.js';
import {state, addT, clearT} from '../core/state.js';
import {pool, uniq} from '../core/words.js';
import {G, info, endGame} from './engine.js';

export function run() {
  const ws = uniq(pool().filter(w => /^[a-z]{3,9}$/i.test(w.en)), 5);
  if (ws.length < 5) { G().innerHTML = '<p>Esta carpeta necesita al menos 5 verbos simples (3 a 9 letras). Cambia «Practicar con».</p>'; return; }
  const SZ = 10, dirs = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
  const grid = Array.from({length: SZ}, () => Array(SZ).fill('')), placed = [];
  for (const w of ws) {
    const word = w.en.toUpperCase(); let ok = false;
    for (let t = 0; t < 300 && !ok; t++) {
      const [dx, dy] = dirs[Math.floor(Math.random() * dirs.length)], x = Math.floor(Math.random() * SZ), y = Math.floor(Math.random() * SZ);
      const ex = x + dx * (word.length - 1), ey = y + dy * (word.length - 1);
      if (ex < 0 || ex >= SZ || ey < 0 || ey >= SZ) continue;
      let fits = true; for (let k = 0; k < word.length; k++) { const c = grid[y + dy * k][x + dx * k]; if (c && c !== word[k]) { fits = false; break; } }
      if (!fits) continue;
      for (let k = 0; k < word.length; k++) grid[y + dy * k][x + dx * k] = word[k];
      placed.push({word, es: w.es, found: false, w}); ok = true;
    }
  }
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let y = 0; y < SZ; y++) for (let x = 0; x < SZ; x++) if (!grid[y][x]) grid[y][x] = ABC[Math.floor(Math.random() * 26)];
  G().innerHTML = `<div class='chips'>${placed.map((p, i) => `<span data-w='${i}'>${p.word.toLowerCase()} <small>(${esc(p.es)})</small></span>`).join('')}</div><div class='ws' style='grid-template-columns:repeat(${SZ},1fr)'>${grid.map((r, y) => r.map((c, x) => `<button data-x='${x}' data-y='${y}'>${c}</button>`).join('')).join('')}</div><div class='row center'><button class='sec' id='wsReset'>🔄 Nueva sopa (cambia las 5 palabras)</button></div>`;
  let secs = 0, start = null, found = 0;
  const upd = () => info(`⏱ ${fmt(secs)} · ${found}/${placed.length}`);
  upd(); addT(setInterval(() => { secs++; upd(); }, 1000));
  $('#wsReset').onclick = () => { clearT(); run(); };
  const cell = (x, y) => G().querySelector(`.ws button[data-x='${x}'][data-y='${y}']`);
  G().querySelectorAll('.ws button').forEach(b => b.onclick = () => {
    const x = +b.dataset.x, y = +b.dataset.y;
    if (!start) { start = {x, y}; b.classList.add('s'); return; }
    const dx = x - start.x, dy = y - start.y, len = Math.max(Math.abs(dx), Math.abs(dy));
    G().querySelectorAll('.ws button.s').forEach(c => c.classList.remove('s'));
    if (len > 0 && (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy))) {
      const sx = Math.sign(dx), sy = Math.sign(dy), cells = []; let str = '';
      for (let k = 0; k <= len; k++) { cells.push([start.x + sx * k, start.y + sy * k]); str += grid[start.y + sy * k][start.x + sx * k]; }
      const rev = [...str].reverse().join('');
      const hit = placed.find(p => !p.found && (p.word === str || p.word === rev));
      if (hit) {
        hit.found = true; found++; state.curW = hit.w; cells.forEach(([cx, cy]) => cell(cx, cy).classList.add('fd'));
        G().querySelector(`[data-w='${placed.indexOf(hit)}']`).classList.add('d'); upd();
        if (found === placed.length) endGame('¡Sopa resuelta!', Math.max(20, 300 - secs * 2), `Tiempo: ${fmt(secs)}`);
      }
    }
    start = null;
  });
}
