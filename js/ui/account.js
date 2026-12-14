import {$} from '../core/utils.js';

// Menú de cuenta: se abre con el botón circular de iniciales y se cierra al tocar fuera o con Escape.
export function initAccount() {
  const btn = $('#btnAcc'), box = $('#acct');
  if (!btn || !box) return;
  const set = open => { box.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
  btn.onclick = e => { e.stopPropagation(); set(box.hidden); };
  document.addEventListener('click', e => { if (!box.hidden && !box.contains(e.target)) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { set(false); btn.focus(); } });
  $('#btnOut').addEventListener('click', () => set(false));
}
