import {$, esc, toast} from '../core/utils.js';
import {state, clearT} from '../core/state.js';
import {pool} from '../core/words.js';
import {refreshHeader} from '../core/points.js';
import {GAMES, GAME_GROUPS, gameById} from '../games/index.js';
import {screen} from './screens.js';

// Abre un juego (su módulo se carga solo cuando se necesita).
export async function launch(k) {
  const g = gameById(k);
  if (!g) return;
  if (pool().length < 6) { toast('Esa carpeta tiene muy pocas palabras. Elige otra en «Practicar con».'); screen('sMenu'); return; }
  clearT(); state.current = k; state.curW = null; state.replay = () => launch(k);
  $('#gTitle').textContent = g.e + ' ' + g.t; $('#gInfo').textContent = ''; screen('sGame');
  $('#G').innerHTML = `<p class='mut center'>Cargando…</p>`;
  try { const m = await g.load(); m.run(); }
  catch (e) { console.error(e); $('#G').innerHTML = `<p class='msg e'>No se pudo cargar el juego.</p>`; }
}

export function back() { clearT(); state.curW = null; refreshHeader(); screen('sMenu'); }

// Selector «Practicar con»: General, todas las palabras o una carpeta específica.
function buildPoolSel() {
  const W = state.words, cnt = k => k === 'all' ? W.length : k === 'general' ? W.filter(w => !w.area).length : W.filter(w => w.area === k).length;
  const opts = [['general', '📘 General'], ['all', '🌐 Todas las palabras'], ...(state.cfg.areas || []).map(a => [a.key, `${a.emoji || '🗂'} ${a.label}`])].filter(([k]) => cnt(k) > 0);
  if (!opts.some(([k]) => k === state.pool)) state.pool = 'general';
  $('#poolSel').innerHTML = opts.map(([k, l]) => `<option value='${esc(k)}' ${k === state.pool ? 'selected' : ''}>${esc(l)} (${cnt(k)})</option>`).join('');
}

export function initMenu() {
  $('#modes').innerHTML = GAME_GROUPS.map(g => `<div class='gh'>${esc(g)}</div><div class='grid'>${GAMES.filter(x => x.group === g).map(m => `<button class='mode' data-k='${m.k}'><div class='e'>${m.e}</div><b>${esc(m.t)}</b><small>${esc(m.d)}</small></button>`).join('')}</div>`).join('');
  $('#modes').onclick = e => { const b = e.target.closest('.mode'); if (b) launch(b.dataset.k); };
  $('#btnBack').onclick = back; state.back = back;
  $('#poolSel').onchange = e => { state.pool = e.target.value; localStorage.vp_pool = state.pool; };
  document.addEventListener('vp:words', buildPoolSel);
}
