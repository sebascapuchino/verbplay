import {$, esc, clean, toast} from '../core/utils.js';
import {state} from '../core/state.js';
import {RULES} from '../grammar/rules.js';
import {TENSES, SUBJECTS, COMPLEMENTS, make, tenseById} from '../grammar/tenses.js';
import {screen} from './nav.js';

// Gramática: reglas básicas, fichas de cada tiempo (con fórmula y tabla de conjugación) y verbo to be.
const V = {tab: 'rules', tense: null, verb: 'play', comp: 'happy'};
const ON = id => state.cfg.enabledTenses.includes(id);
const isBe = t => t.id.startsWith('be_');
const M3 = [['aff', 'Afirmativa'], ['neg', 'Negativa'], ['q', 'Pregunta']];
const PRACTICE = [['conjugate', '🔧 Conjugador'], ['aux', '🔀 Auxiliares'], ['build', '🧩 Arma la oración'], ['spot', '🔎 ¿Cuál es correcta?']];
const sent = r => r.tokens.map((w, i) => i === r.auxIdx ? `<b>${esc(w)}</b>` : esc(w)).join(' ') + r.text.slice(-1);
const verbList = () => [...new Set(state.words.map(w => clean(w.en)).filter(v => /^[a-z]+$/.test(v) && v !== 'be'))].sort();

const rulesHtml = () => RULES.map(r => `<div class='gcard'><h3>${esc(r.title)}</h3><div class='formula'>${r.formula}</div><ul>${r.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${r.ex.map(([en, es]) => `<div class='ex'>${esc(en)}<small>${esc(es)}</small></div>`).join('')}</div>`).join('');

const beIntro = () => `<div class='gcard'><h3>Verbo to be (ser / estar)</h3><div class='formula'>I → <b>am</b> · he / she / it → <b>is</b> · you / we / they → <b>are</b></div><div class='formula'>Pasado: I / he / she / it → <b>was</b> · you / we / they → <b>were</b></div><div class='formula'>Futuro: S + <b>will be</b></div><ul><li>Con to be no se usa do/does.</li><li>Negativa: to be + not (is not = isn't).</li><li>Pregunta: to be va antes del sujeto: Is she tired?</li></ul></div>`;

const listHtml = groups => groups.map(g => `<div class='gh2'>${esc(g)}</div>` + TENSES.filter(t => t.group === g).map(t => `<button class='tn ${ON(t.id) ? '' : 'locked'}' data-t='${t.id}'><b>${ON(t.id) ? '' : '🔒 '}${esc(t.name)}</b><div class='mut'>${esc(t.use)}</div><div class='formula'>${esc(t.formula.aff)}</div></button>`).join('')).join('');

function tableHtml(t) {
  const verb = isBe(t) ? 'be' : V.verb;
  return `<div class='gt'><table><tr><th>Sujeto</th>${M3.map(m => `<th>${m[1]}</th>`).join('')}</tr>${SUBJECTS.map(s => `<tr><td><b>${s.en}</b> <small class='mut'>${s.es}</small></td>${M3.map(([m]) => `<td>${sent(make(t.id, s.en, verb, m, V.comp))}</td>`).join('')}</tr>`).join('')}</table></div>`;
}

function detailHtml(t) {
  const picker = isBe(t)
    ? `<label class='mut'>Complemento</label><select id='gComp'>${COMPLEMENTS.map(c => `<option ${c === V.comp ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`
    : `<label class='mut'>Verbo (de tu base de datos)</label><input id='gVerb' list='dlVerbs' value='${esc(V.verb)}' autocomplete='off'><datalist id='dlVerbs'>${verbList().map(v => `<option value='${esc(v)}'>`).join('')}</datalist>`;
  return `<button class='sec' id='gBackList' style='margin-top:10px'>← Tiempos</button><div class='gcard'><h3>${esc(t.name)}</h3><p>${esc(t.use)}</p><p class='mut'>Señales: ${esc(t.signals)}</p>
    ${M3.map(([m, l]) => `<div class='formula'><b>${l}:</b> ${esc(t.formula[m])}</div>`).join('')}${picker}<div id='gTable'>${tableHtml(t)}</div>
    <div class='gh2'>🎮 Practicar este tiempo</div><div class='row'>${PRACTICE.map(([k, l]) => `<button data-pr='${k}'>${l}</button>`).join('')}</div></div>`;
}

function render() {
  document.querySelectorAll('#gramTabs button').forEach(b => b.classList.toggle('on', b.dataset.gt === V.tab));
  const body = $('#gramBody'), t = V.tense && tenseById(V.tense);
  if (V.tab === 'rules') body.innerHTML = rulesHtml();
  else if (t && (V.tab === 'be') === isBe(t)) body.innerHTML = detailHtml(t);
  else if (V.tab === 'be') body.innerHTML = beIntro() + listHtml(['Verbo to be']);
  else body.innerHTML = listHtml(['Presente', 'Pasado', 'Futuro']);

  body.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
    if (!ON(b.dataset.t)) return toast('Este tiempo está bloqueado. El administrador puede habilitarlo.');
    V.tense = b.dataset.t; render(); window.scrollTo(0, 0);
  });
  const back = $('#gBackList'); if (back) back.onclick = () => { V.tense = null; render(); };
  const gv = $('#gVerb'); if (gv) gv.oninput = () => { const v = clean(gv.value); if (/^[a-z]+$/.test(v)) { V.verb = v; $('#gTable').innerHTML = tableHtml(t); } };
  const gc = $('#gComp'); if (gc) gc.onchange = () => { V.comp = gc.value; $('#gTable').innerHTML = tableHtml(t); };
  body.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => document.dispatchEvent(new CustomEvent('vp:launch', {detail: {k: b.dataset.pr, preset: {tense: t.id}}})));
}

export function openGrammar() { render(); screen('sGrammar'); }
// Abre la ficha de un verbo concreto (se usa desde el diccionario).
export function openGrammarFor(verb) {
  V.tab = 'tenses'; V.verb = clean(verb).split(' ')[0];
  V.tense = (V.tense && !isBe(tenseById(V.tense)) && ON(V.tense)) ? V.tense : 'present_simple';
  render(); screen('sGrammar');
}

export function initGrammar() {
  $('#gramBack').onclick = () => screen('sMenu');
  $('#gramTabs').onclick = e => { const b = e.target.closest('[data-gt]'); if (!b) return; V.tab = b.dataset.gt; V.tense = null; render(); };
}
