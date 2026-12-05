import {$, esc, toast} from '../core/utils.js';
import {state, clearT} from '../core/state.js';
import {pool} from '../core/words.js';
import {refreshHeader} from '../core/points.js';
import {MODES, GROUPS, LOADERS} from '../games/registry.js';
import {screen} from './nav.js';
import {openDict} from './dictionary.js';
import {openGrammar} from './grammar-view.js';
import {openAdd} from './add-word.js';

// Selector «Practicar con»: General, todas las palabras o una carpeta específica.
export function buildPoolSel() {
  const cnt = k => k === 'all' ? state.words.length : k === 'general' ? state.words.filter(w => !w.area).length : state.words.filter(w => w.area === k).length;
  const opts = [['general', '📘 General'], ['all', '🌐 Todas las palabras'], ...(state.cfg.areas || []).map(a => [a.key, `${a.emoji || '🗂'} ${a.label}`])].filter(([k]) => cnt(k) > 0);
  if (!opts.some(([k]) => k === state.pool)) state.pool = 'general';
  $('#poolSel').innerHTML = opts.map(([k, l]) => `<option value='${esc(k)}' ${k === state.pool ? 'selected' : ''}>${esc(l)} (${cnt(k)})</option>`).join('');
}

export function showMenu() {
  clearT(); state.curW = null; refreshHeader(); buildPoolSel();
  if (state.user) $('#hello').textContent = 'Hola, ' + state.user.name.split(' ')[0] + ' 👋';
  screen('sMenu');
}

// Abre un juego. preset (opcional) lo usan los juegos de gramática, ej. {tense: 'past_simple'}.
export async function launch(k, preset = null) {
  if (state.words.length < 6) { toast('Faltan palabras en la base de datos.'); return showMenu(); }
  if (!k.startsWith('conj') && ['multi', 'type', 'memory', 'missing', 'search', 'connect', 'rush'].includes(k) && pool().length < 6) { toast('Esa carpeta tiene muy pocas palabras. Elige otra en «Practicar con».'); return showMenu(); }
  clearT(); state.current = k; state.preset = preset; state.curW = null;
  state.replay = () => launch(k, preset); state.back = showMenu;
  const m = MODES.find(x => x.k === k);
  $('#gTitle').textContent = `${m.e} ${m.t}`; $('#gInfo').textContent = '';
  screen('sGame');
  const mod = await LOADERS[k]();
  mod.run();
}

export function initMenu() {
  $('#modes').innerHTML = GROUPS.map(g => `<div class='gh'>${esc(g.label)}</div><div class='grid'>${MODES.filter(m => m.g === g.id).map(m => `<button class='mode' data-k='${m.k}'><div class='e'>${m.e}</div><b>${esc(m.t)}</b><small>${esc(m.d)}</small></button>`).join('')}</div>`).join('');
  $('#modes').onclick = e => { const b = e.target.closest('.mode'); if (b) launch(b.dataset.k); };
  $('#poolSel').onchange = e => { state.pool = e.target.value; localStorage.vp_pool = state.pool; };
  $('#btnBack').onclick = showMenu;
  $('#btnDict').onclick = openDict;
  $('#btnGrammar').onclick = openGrammar;
  $('#btnAdd').onclick = openAdd;
  document.addEventListener('vp:words', buildPoolSel);
  document.addEventListener('vp:launch', e => launch(e.detail.k, e.detail.preset));
}
