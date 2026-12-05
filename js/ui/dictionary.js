import {$, esc, norm, clean} from '../core/utils.js';
import {state} from '../core/state.js';
import {areaLabel} from '../core/words.js';
import {getForm} from '../grammar/conjugator.js';
import {screen} from './nav.js';
import {openReport} from './report.js';
import {openGrammarFor} from './grammar-view.js';

// Diccionario: filtra por inicio de palabra (español o inglés), por letra y por carpeta.
const DS = {scope: 'all', area: null, lang: 'both', letter: ''};
const hitEs = (w, p) => norm(w.es).startsWith(p);
const hitEn = (w, p) => clean(w.en).startsWith(p);
const matches = (w, p) => !p || (DS.lang === 'es' ? hitEs(w, p) : DS.lang === 'en' ? hitEn(w, p) : (hitEs(w, p) || hitEn(w, p)));
const hl = (t, p) => (p && norm(String(t).slice(0, p.length)) === p) ? `<u>${esc(String(t).slice(0, p.length))}</u>${esc(String(t).slice(p.length))}` : esc(t);

function base() {
  if (DS.scope === 'general') return state.words.filter(w => !w.area);
  if (DS.scope === 'areas') return DS.area ? state.words.filter(w => w.area === DS.area) : state.words.filter(w => w.area);
  return state.words;
}

export function openDict() { render(); screen('sDict'); }

function render() {
  $('#dictTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.sc === DS.scope));
  $('#dictLang').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.lg === DS.lang));
  const q = norm($('#dictSearch').value), p = q || DS.letter, list0 = base(), on = (state.cfg.forms || []).filter(t => t.enabled);
  const showFolders = DS.scope === 'areas' && !DS.area && !p;
  $('#dictFolders').style.display = showFolders ? 'grid' : 'none';
  $('#dictList').style.display = showFolders ? 'none' : 'grid';
  $('#dictLetters').style.display = showFolders ? 'none' : 'flex';
  $('#dictCrumb').innerHTML = (DS.scope === 'areas' && DS.area) ? `<button class='sec' data-back='1'>← Carpetas</button> <b style='margin-left:8px'>${esc(areaLabel(DS.area))}</b>` : '';
  if (showFolders) {
    $('#dictFolders').innerHTML = (state.cfg.areas || []).map(a => { const n = state.words.filter(w => w.area === a.key).length; return n ? `<button class='folder' data-fa='${esc(a.key)}'><div class='e'>${esc(a.emoji || '🗂')}</div><b>${esc(a.label)}</b><small>${n} verbos</small></button>` : ''; }).join('') || '<p>Aún no hay carpetas con verbos.</p>';
    $('#dictCount').textContent = `${state.words.filter(w => w.area).length} verbos específicos`;
    return;
  }
  const letterCount = l => list0.filter(w => DS.lang === 'es' ? hitEs(w, l) : DS.lang === 'en' ? hitEn(w, l) : (hitEs(w, l) || hitEn(w, l))).length;
  $('#dictLetters').innerHTML = `<button class='all ${(!DS.letter && !q) ? 'on' : ''}' data-l=''>Todas</button>` + 'abcdefghijklmnopqrstuvwxyz'.split('').map(l => { const n = letterCount(l); return `<button data-l='${l}' class='${DS.letter === l ? 'on' : ''}' ${n ? '' : 'disabled'} title='${n} verbos'>${l}</button>`; }).join('');
  const key = w => DS.lang === 'en' ? clean(w.en) : DS.lang === 'es' ? norm(w.es) : ((p && !hitEs(w, p)) ? clean(w.en) : norm(w.es));
  const list = list0.filter(w => matches(w, p)).sort((a, b) => key(a).localeCompare(key(b)));
  $('#dictCount').textContent = `${list.length} ${list.length === 1 ? 'palabra' : 'palabras'}`;
  $('#dictList').innerHTML = list.map(w => {
    const forms = on.map(t => { const f = getForm(w, t.key); return `<div><b>${esc(t.label)}:</b> ${esc(f.es)} / ${esc(f.en)}${f.auto ? ' <small>(auto)</small>' : ''}</div>`; }).join('');
    const esHit = p && DS.lang !== 'en' && hitEs(w, p), enHit = p && DS.lang !== 'es' && hitEn(w, p);
    return `<div class='dc'><button class='rp' data-rp='${esc(clean(w.en))}' title='Reportar un error'>⚑</button><button class='rp' style='right:34px' data-cj='${esc(clean(w.en))}' title='Ver conjugación'>📐</button>
      ${w.area ? `<span class='tag'>${esc(areaLabel(w.area))}</span>` : ''}
      <div class='es'>${esHit ? hl(w.es, p) : esc(w.es)}</div><div class='ar'>⇅</div><div class='en'>${enHit ? hl(w.en, p) : esc(w.en)}</div>
      ${forms ? `<div class='fm'>${forms}</div>` : ''}
      <div class='fm'><small>${w.addedBy ? 'Agregada por ' + esc(w.addedBy) : 'Palabra base'}</small></div></div>`;
  }).join('') || '<p>No hay palabras que empiecen así.</p>';
}

export function initDictionary() {
  $('#dictBack').onclick = () => screen('sMenu');
  $('#dictSearch').oninput = () => { DS.letter = ''; render(); };
  $('#dictTabs').onclick = e => { const b = e.target.closest('[data-sc]'); if (!b) return; DS.scope = b.dataset.sc; DS.area = null; DS.letter = ''; $('#dictSearch').value = ''; render(); };
  $('#dictLang').onclick = e => { const b = e.target.closest('[data-lg]'); if (!b) return; DS.lang = b.dataset.lg; render(); };
  $('#dictLetters').onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; DS.letter = (b.dataset.l && DS.letter === b.dataset.l) ? '' : b.dataset.l; $('#dictSearch').value = ''; render(); };
  $('#dictFolders').onclick = e => { const b = e.target.closest('[data-fa]'); if (!b) return; DS.area = b.dataset.fa; DS.letter = ''; $('#dictSearch').value = ''; render(); };
  $('#dictCrumb').onclick = e => { if (e.target.closest('[data-back]')) { DS.area = null; DS.letter = ''; render(); } };
  $('#dictList').onclick = e => {
    const r = e.target.closest('[data-rp]'), c = e.target.closest('[data-cj]');
    if (r) { state.curW = state.words.find(w => clean(w.en) === r.dataset.rp); openReport(); }
    if (c) openGrammarFor(c.dataset.cj);
  };
  document.addEventListener('vp:words', () => { if ($('#sDict').classList.contains('on')) render(); });
}
