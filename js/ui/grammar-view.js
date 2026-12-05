import {$, esc, clean, toast} from '../core/utils.js';
import {state} from '../core/state.js';
import {RULES} from '../grammar/rules.js';
import {TENSES, SUBJECTS, COMPLEMENTS, make} from '../grammar/tenses.js';
import {contract} from '../grammar/contractions.js';
import {base} from '../grammar/conjugator.js';
import {screen} from './screens.js';
import {launch} from './menu.js';

// Fichas de gramática: reglas básicas, tiempos verbales y verbo to be. Todo se genera desde grammar/tenses.js y rules.js.
const GV = {tab: 'rules', open: 'present_simple', verb: 'play', comp: COMPLEMENTS[0]};
const MODES = [['aff', 'Afirmativa'], ['neg', 'Negativa'], ['q', 'Pregunta']];
const isOn = id => (state.cfg.enabledTenses || []).includes(id);
const verbList = () => [...new Set(state.words.map(w => clean(w.en)).filter(v => /^[a-z]{2,}$/.test(v) && v !== 'be'))].sort();

const rulesTab = () => RULES.map(r => `<div class='gcard'><h3>${esc(r.title)}</h3><div class='formula'>${r.formula}</div><ul>${r.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${r.ex.map(x => `<div class='ex'>${esc(x[0])}<small>${esc(x[1])}</small></div>`).join('')}</div>`).join('');

function controls(t) {
  if (t.id.startsWith('be_')) return `<div class='row' style='margin:10px 0'><span class='mut'>Complemento:</span><select id='gvComp' style='max-width:220px'>${COMPLEMENTS.map(c => `<option ${c === GV.comp ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>`;
  return `<div class='row' style='margin:10px 0'><span class='mut'>Verbo:</span><input id='gvVerb' list='gvList' value='${esc(GV.verb)}' style='max-width:220px'><datalist id='gvList'>${verbList().map(v => `<option value='${esc(v)}'>`).join('')}</datalist></div>`;
}

function table(t) {
  const isBe = t.id.startsWith('be_');
  const rows = SUBJECTS.map(s => `<tr><td><b>${esc(s.en)}</b> <span class='mut'>${esc(s.es)}</span></td>${MODES.map(([m]) => { const r = make(t.id, s.en, isBe ? 'be' : GV.verb, m, GV.comp); return `<td>${esc(r.text)}<br><small class='mut'>${esc(contract(r.tokens).join(' '))}${m === 'q' ? '?' : '.'}</small></td>`; }).join('')}</tr>`).join('');
  return `<div class='gt'><table><thead><tr><th>Sujeto</th>${MODES.map(([, l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

const detail = t => `<div class='gcard'><h3>${esc(t.name)}</h3><p>${esc(t.use)}</p><p class='mut'><b>Señales:</b> ${esc(t.signals)}</p>`
  + MODES.map(([m, l]) => `<div class='gh2'>${l}</div><div class='formula'>${esc(t.formula[m])}</div>`).join('')
  + controls(t) + table(t)
  + `<div class='row' style='margin-top:12px'><button data-play='${t.id.startsWith('be_') ? 'aux' : 'conjugate'}'>Practicar</button><button class='sec' data-play='formula'>Arma la oración</button></div></div>`;

function tensesTab(kind) {
  const list = TENSES.filter(t => t.id.startsWith('be_') === (kind === 'be'));
  return [...new Set(list.map(t => t.group))].map(g => `<div class='gh2'>${esc(g)}</div>` + list.filter(t => t.group === g).map(t => {
    const on = isOn(t.id);
    return `<button class='tn ${on ? '' : 'locked'}' data-t='${t.id}'>${on ? '' : '🔒 '}<b>${esc(t.name)}</b><br><small class='mut'>${esc(t.formula.aff)}</small></button>` + (GV.open === t.id && on ? detail(t) : '');
  }).join('')).join('');
}

function render() {
  $('#gramTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.gt === GV.tab));
  $('#gramBody').innerHTML = GV.tab === 'rules' ? rulesTab() : tensesTab(GV.tab === 'be' ? 'be' : 'verb');
}

export function initGrammar() {
  $('#btnGrammar').onclick = () => { render(); screen('sGrammar'); };
  $('#gramBack').onclick = () => screen('sMenu');
  $('#gramTabs').onclick = e => { const b = e.target.closest('[data-gt]'); if (!b) return; GV.tab = b.dataset.gt; GV.open = null; render(); };
  $('#gramBody').onclick = e => {
    const t = e.target.closest('[data-t]'), p = e.target.closest('[data-play]');
    if (t) { if (!isOn(t.dataset.t)) { toast('Este tiempo aún no está habilitado. Lo desbloquea el administrador.'); return; } GV.open = GV.open === t.dataset.t ? null : t.dataset.t; render(); }
    if (p) launch(p.dataset.play);
  };
  $('#gramBody').onchange = e => {
    if (e.target.id === 'gvVerb') { GV.verb = clean(e.target.value) || 'play'; render(); }
    if (e.target.id === 'gvComp') { GV.comp = e.target.value; render(); }
  };
  document.addEventListener('vp:conj', e => { const w = e.detail; if (!w) return; GV.tab = 'tenses'; GV.verb = base(w.en); GV.open = isOn('present_simple') ? 'present_simple' : null; render(); screen('sGrammar'); });
}
