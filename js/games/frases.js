import {$, esc, shuffle, cap} from '../core/utils.js';
import {state} from '../core/state.js';
import {track} from '../core/stats.js';
import {G, info, progress, endGame} from './engine.js';
import {MODE_LABEL} from './g-common.js';
import {tenseById} from '../grammar/tenses.js';
import {SENTENCES, RULES, NAMES} from '../data/sentences.js';

// Frases para memorizar. Antes de empezar se elige la cantidad (pocas, medias, muchas) y el tiempo (todos o uno).
// Arriba va la oración en inglés (se puede ocultar) con su traducción, y abajo se arma tocando las palabras.
// Al colocar la última palabra se revisa sola: si está bien, informe con la norma; si no, las posiciones incorrectas se marcan en amarillo.
const YELLOW = 'background:#fde047;color:#1a1a1a;';
const SIZES = [['few', 'Pocas', 6], ['mid', 'Medias', 12], ['many', 'Muchas', 24]];
const TENSE_OPTS = [['all', 'Todos los tiempos'], ['present_simple', 'Presente simple'], ['present_continuous', 'Presente continuo'], ['past_simple', 'Pasado simple']];
const lc = w => (w === 'I' || NAMES.includes(w)) ? w : w.toLowerCase();
const parse = s => ({...s, end: s.en.slice(-1), toks: s.en.slice(0, -1).split(' ').map(lc)});
const loadPrefs = () => { try { return JSON.parse(localStorage.vp_frases || '{}'); } catch (e) { return {}; } };

// Reparte las oraciones entre los grupos (tiempo × tipo) para que cada partida sea variada.
function pickSet(N, tense) {
  const groups = {};
  SENTENCES.filter(s => tense === 'all' || s.t === tense).forEach(s => { const k = s.t + '|' + s.m; (groups[k] = groups[k] || []).push(s); });
  const queues = shuffle(Object.keys(groups)).map(k => shuffle(groups[k])), out = [];
  for (let r = 0; out.length < N; r++) {
    let any = false;
    for (const q of queues) { if (q[r]) { out.push(q[r]); any = true; if (out.length >= N) break; } }
    if (!any) break;
  }
  return shuffle(out);
}

// Pantalla previa: cantidad y tiempo.
export function run() {
  const saved = loadPrefs();
  let size = SIZES.some(s => s[0] === saved.size) ? saved.size : 'mid', tense = TENSE_OPTS.some(t => t[0] === saved.tense) ? saved.tense : 'all';
  info('');
  const count = () => Math.min(SIZES.find(s => s[0] === size)[2], SENTENCES.filter(s => tense === 'all' || s.t === tense).length);
  G().innerHTML = `<h3 class='center'>Frases para memorizar</h3><p class='mut center'>Elige cuántas oraciones y qué tiempo quieres practicar.</p>`
    + `<div class='center'><b>Cantidad</b></div><div class='row center'><div class='seg' id='fSize'>${SIZES.map(([k, l, n]) => `<button data-v='${k}'>${l} (${n})</button>`).join('')}</div></div>`
    + `<div class='center' style='margin-top:14px'><b>Tiempo verbal</b></div><div class='row center'><div class='seg' id='fTense'>${TENSE_OPTS.map(([k, l]) => `<button data-v='${k}'>${l}</button>`).join('')}</div></div>`
    + `<p class='center mut' id='fInfo' role='status'></p><div class='row center'><button id='fStart'>Empezar</button></div>`;
  const paint = () => {
    $('#fSize').querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === size));
    $('#fTense').querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === tense));
    $('#fInfo').textContent = `Practicarás ${count()} oraciones.`;
  };
  $('#fSize').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { size = b.dataset.v; paint(); } };
  $('#fTense').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { tense = b.dataset.v; paint(); } };
  $('#fStart').onclick = () => {
    try { localStorage.vp_frases = JSON.stringify({size, tense}); } catch (e) { console.warn(e); }
    play(pickSet(count(), tense).map(parse));
  };
  paint();
}

function play(set) {
  const N = set.length;
  let i = 0, score = 0, ok = 0, hide = false;
  (function next() {
    if (i >= N) return endGame('Frases para memorizar', score, `${ok} de ${N} correctas`);
    const q = set[i], t = tenseById(q.t), key = q.t + '|' + q.m, meta = {tense: q.t, mode: q.m};
    const bank = shuffle(q.toks.map(x => ({x})));
    let chosen = [], bad = [], tries = 0, done = false, result = '', tracked = false;
    state.curW = null; info(`${i + 1}/${N} · ⭐${score}`);
    G().innerHTML = progress(i, N)
      + `<div class='row center'><span class='tag'>${esc(t.name)}</span><span class='tag'>${MODE_LABEL[q.m]}</span></div>`
      + `<div class='center' style='margin:10px 0'><div class='big' id='sModel' style='font-size:1.5rem;margin:6px 0'></div><div class='mut'>${esc(q.es)}</div></div>`
      + `<div class='row center'><button class='sec' id='sHide'></button></div>`
      + `<div id='built' class='row' style='min-height:64px;margin:14px 0;padding:10px;border:2px dashed var(--line);border-radius:14px'></div>`
      + `<div id='bank' class='row center'></div>`
      + `<div id='rep' role='status' aria-live='polite' style='margin-top:14px'></div>`
      + `<div class='row center' style='margin-top:12px'><button class='sec' id='sClr'>Borrar</button><button class='sec' id='sShow'>Ver respuesta</button><button id='sNext' hidden>${i + 1 >= N ? 'Terminar' : 'Siguiente'}</button></div>`;
    const rule = () => `<p><b>Fórmula:</b> ${esc(t.formula[q.m])}</p><p><b>Recuerda:</b> ${esc(RULES[key])}</p>`;
    const paintModel = () => {
      $('#sModel').innerHTML = hide ? `<span class='mut' style='font-size:1rem'>Oración oculta: guíate por la traducción.</span>` : esc(q.en);
      $('#sHide').textContent = hide ? '👁 Mostrar la oración' : '👁 Ocultar la oración';
    };
    const N0 = q.toks.length;
    const draw = () => {
      $('#built').innerHTML = chosen.length
        ? chosen.map((k, p) => `<button class='${result === 'ok' ? 'right' : 'sec'}' data-r='${p}' style='${bad[p] ? YELLOW : ''}${done ? 'opacity:1;' : ''}' ${done ? 'disabled' : ''}>${esc(p === 0 ? cap(bank[k].x) : bank[k].x)}</button>`).join('') + `<span style='font-weight:700;font-size:1.3rem'>${esc(q.end)}</span>`
        : `<span class='mut'>Toca las palabras de abajo en orden. Toca una palabra colocada para quitarla.</span>`;
      $('#bank').innerHTML = bank.map((b, k) => chosen.includes(k) ? '' : `<button class='sec' data-k='${k}' ${done ? 'disabled' : ''}>${esc(b.x)}</button>`).join('');
      $('#bank').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (done) return; chosen.push(+b.dataset.k); changed(); if (chosen.length === N0) check(); });
      $('#built').querySelectorAll('[data-r]').forEach(b => b.onclick = () => { if (done) return; chosen.splice(+b.dataset.r, 1); changed(); });
    };
    const changed = () => { bad = []; $('#rep').innerHTML = ''; draw(); };
    const finishUI = () => { $('#sClr').disabled = true; $('#sShow').disabled = true; $('#sNext').hidden = false; $('#sNext').focus(); info(`${i + 1}/${N} · ⭐${score}`); };
    const check = () => {
      bad = chosen.map((k, p) => bank[k].x !== q.toks[p]);
      const good = !bad.some(Boolean);
      if (!tracked) { track(good, meta); tracked = true; }
      if (good) {
        done = true; result = 'ok'; bad = [];
        score += tries ? 5 : 10; if (!tries) ok++;
        $('#rep').innerHTML = `<p><b>🎉 ¡Felicidades, está bien!</b>${tries ? ' Lo corregiste.' : ''}</p>${rule()}`;
        draw(); finishUI();
      } else {
        tries++;
        $('#rep').innerHTML = `<p><b>Hay palabras en amarillo:</b> están en una posición que no les corresponde. Toca una palabra para quitarla y vuelve a colocarla.</p>${rule()}`;
        draw();
      }
    };
    $('#sHide').onclick = () => { hide = !hide; paintModel(); };
    $('#sClr').onclick = () => { if (!done) { chosen = []; changed(); } };
    $('#sShow').onclick = () => {
      if (done) return;
      done = true; result = 'shown';
      if (!tracked) { track(false, meta); tracked = true; }
      const used = new Set();
      chosen = q.toks.map(w => { const k = bank.findIndex((b, j) => b.x === w && !used.has(j)); used.add(k); return k; });
      bad = [];
      $('#rep').innerHTML = `<p><b>Respuesta:</b> ${esc(q.en)}</p>${rule()}`;
      draw(); finishUI();
    };
    $('#sNext').onclick = () => { i++; next(); };
    paintModel(); draw();
  })();
}
