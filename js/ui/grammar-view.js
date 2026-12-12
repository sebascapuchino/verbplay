import {$, esc, clean, rnd, toast} from '../core/utils.js';
import {state} from '../core/state.js';
import {RULES} from '../grammar/rules.js';
import {TENSES, SUBJECTS, COMPLEMENTS, make} from '../grammar/tenses.js';
import {contract} from '../grammar/contractions.js';
import {base} from '../grammar/conjugator.js';
import {bricks, sentence, colorText, legend} from '../grammar/visual.js';
import {screen} from './screens.js';
import {launch} from './menu.js';

// Fichas visuales de gramática: reglas básicas, tiempos verbales y verbo to be.
// Cada ficha muestra la fórmula en ladrillos de color y ejemplos reales con las mismas palabras coloreadas.
const GV = {tab: 'rules', open: 'present_simple', verb: 'play', subj: 'she', comp: COMPLEMENTS[0]};
const MODES = [['aff', 'Afirmativa', '✅'], ['neg', 'Negativa', '❌'], ['q', 'Pregunta', '❓']];
const GROUP = {Presente: ['pres', '🟢'], Pasado: ['past', '🟠'], Futuro: ['fut', '🟣'], 'Verbo to be': ['be', '🧩']};
const isOn = id => (state.cfg.enabledTenses || []).includes(id);
const verbList = () => [...new Set(state.words.map(w => clean(w.en)).filter(v => /^[a-z]{2,}$/.test(v) && v !== 'be'))].sort();

const rulesTab = () => legend() + RULES.map(r => `<div class='ficha'><div class='fh'><span class='fe'>📌</span><h3>${esc(r.title)}</h3></div><div class='fbody'><div class='frm'>${r.formula}</div><ul>${r.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${r.ex.map(x => `<div class='ex'><div>${colorText(x[0])}</div><small>${esc(x[1])}</small></div>`).join('')}</div></div>`).join('');

function controls(t) {
  const subs = `<div class='subs'>${SUBJECTS.map(s => `<button data-sub='${s.en}' class='${s.en === GV.subj ? 'on' : ''}' title='${esc(s.es)}'>${esc(s.en)}</button>`).join('')}<button class='sec' data-rand='1'>🎲 Otro ejemplo</button></div>`;
  if (t.id.startsWith('be_')) return subs + `<div class='row'><span class='mut'>Complemento:</span><select id='gvComp' style='max-width:220px'>${COMPLEMENTS.map(c => `<option ${c === GV.comp ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>`;
  return subs + `<div class='row'><span class='mut'>Verbo:</span><input id='gvVerb' list='gvList' value='${esc(GV.verb)}' style='max-width:220px'><datalist id='gvList'>${verbList().map(v => `<option value='${esc(v)}'>`).join('')}</datalist></div>`;
}

// Una fila por tipo de oración: fórmula en ladrillos + ejemplo coloreado (+ forma contraída si existe).
function rows(t) {
  const isBe = t.id.startsWith('be_');
  return MODES.map(([m, l, ico]) => {
    const r = make(t.id, GV.subj, isBe ? 'be' : GV.verb, m, GV.comp), end = m === 'q' ? '?' : '.';
    const short = contract(r.tokens).join(' ') + end;
    return `<div class='frow ${m}'><div class='fm'>${ico} ${l}</div>${bricks(t.formula[m])}<div class='fex'>${sentence(r.tokens, r.auxIdx, isBe, end)}</div>${short.toLowerCase() !== r.text.toLowerCase() ? `<small class='mut'>También: ${esc(short)}</small>` : ''}</div>`;
  }).join('');
}

function table(t) {
  const isBe = t.id.startsWith('be_');
  const body = SUBJECTS.map(s => `<tr><td><b>${esc(s.en)}</b> <span class='mut'>${esc(s.es)}</span></td>${MODES.map(([m]) => { const r = make(t.id, s.en, isBe ? 'be' : GV.verb, m, GV.comp); return `<td>${esc(r.text)}<br><small class='mut'>${esc(contract(r.tokens).join(' '))}${m === 'q' ? '?' : '.'}</small></td>`; }).join('')}</tr>`).join('');
  return `<div class='gt'><table><thead><tr><th>Sujeto</th>${MODES.map(([, l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function ficha(t) {
  const [g, ico] = GROUP[t.group] || ['pres', '📘'];
  return `<div class='ficha g-${g}'><div class='fh'><span class='fe'>${ico}</span><div><h3>${esc(t.name)}</h3><small>${esc(t.group)}</small></div></div><div class='fbody'>`
    + `<div class='fsec'><div class='fl'>🧭 ¿Cuándo se usa?</div><p>${esc(t.use)}</p><div class='chips2'>${t.signals.split(',').map(s => `<span>${esc(s.trim())}</span>`).join('')}</div></div>`
    + `<div class='fsec'><div class='fl'>🧱 Fórmulas y ejemplos</div>${legend()}${controls(t)}${rows(t)}</div>`
    + `<details class='fsec'><summary>📊 Ver la tabla completa por sujeto</summary>${table(t)}</details>`
    + `<div class='row' style='margin-top:12px'><button data-play='${t.id.startsWith('be_') ? 'aux' : 'conjugate'}'>Practicar</button><button class='sec' data-play='formula'>Arma la oración</button></div></div></div>`;
}

function tensesTab(kind) {
  const list = TENSES.filter(t => t.id.startsWith('be_') === (kind === 'be'));
  return [...new Set(list.map(t => t.group))].map(g => `<div class='gh2'>${esc(g)}</div>` + list.filter(t => t.group === g).map(t => {
    const on = isOn(t.id);
    return `<button class='tn ${on ? '' : 'locked'}' data-t='${t.id}'>${on ? '' : '🔒 '}<b>${esc(t.name)}</b>${bricks(t.formula.aff)}</button>` + (GV.open === t.id && on ? ficha(t) : '');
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
    const t = e.target.closest('[data-t]'), p = e.target.closest('[data-play]'), s = e.target.closest('[data-sub]'), r = e.target.closest('[data-rand]');
    if (t) { if (!isOn(t.dataset.t)) { toast('Este tiempo aún no está habilitado. Lo desbloquea el administrador.'); return; } GV.open = GV.open === t.dataset.t ? null : t.dataset.t; render(); }
    if (s) { GV.subj = s.dataset.sub; render(); }
    if (r) { GV.subj = rnd(SUBJECTS).en; if (GV.tab !== 'be') GV.verb = rnd(verbList()); else GV.comp = rnd(COMPLEMENTS); render(); }
    if (p) launch(p.dataset.play);
  };
  $('#gramBody').onchange = e => {
    if (e.target.id === 'gvVerb') { GV.verb = clean(e.target.value) || 'play'; render(); }
    if (e.target.id === 'gvComp') { GV.comp = e.target.value; render(); }
  };
  document.addEventListener('vp:conj', e => { const w = e.detail; if (!w) return; GV.tab = 'tenses'; GV.verb = base(w.en); GV.open = isOn('present_simple') ? 'present_simple' : null; render(); screen('sGrammar'); });
}
