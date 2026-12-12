import {$, esc, shuffle, toast} from '../core/utils.js';
import {TIPS} from '../data/tips.js';
import {load, markSwipe, markQuiz, weakScore, resetProgress} from '../core/progress.js';
import {bricks, colorText} from '../grammar/visual.js';
import {screen} from './screens.js';

// Tips: tarjetas para deslizar (derecha = lo entiendo, izquierda = no lo entiendo).
// Al terminar se repasan los difíciles con explicación, ejemplos y ejercicios; los fallos alimentan los «puntos débiles».
const TV = {mode: 'home', deck: [], i: 0, unk: [], k: 0, q: {ok: 0, tot: 0}};
const body = () => $('#tipsBody');
const fml = f => /[·→]/.test(f) ? `<div class='frm'>${esc(f)}</div>` : bricks(f);
const exb = x => `<div class='ex'><div>${colorText(x[0])}</div><small>${esc(x[1])}</small></div>`;
const gl = q => 'https://www.google.com/search?q=' + encodeURIComponent(q);
const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
const links = t => `<a class='lnk' href='${gl(t.q + ' examples')}' target='_blank' rel='noopener'>🔎 Buscar en Google</a><a class='lnk' href='${yt(t.q + ' english lesson')}' target='_blank' rel='noopener'>▶️ Ver en YouTube</a>`;
const weakList = P => TIPS.map(t => ({t, s: weakScore(P[t.id])})).filter(x => x.s > 0).sort((a, b) => b.s - a.s);

function home() {
  TV.mode = 'home'; $('#tipsInfo').textContent = '';
  const P = load(), seen = TIPS.filter(t => P[t.id]).length, ok = TIPS.filter(t => P[t.id] && P[t.id].u).length, weak = weakList(P);
  body().innerHTML = `<div class='card center'><div class='big' style='margin:6px 0'>💡 Tips de gramática</div><p class='mut'>Desliza a la <b>derecha</b> lo que entiendes y a la <b>izquierda</b> lo que no. Al final te explico lo que marcaste, con ejemplos y ejercicios.</p><div class='row center'><button data-a='deck'>🎴 Empezar mazo (${TIPS.length} tips)</button>${weak.length ? `<button class='sec' data-a='weak'>🎯 Reforzar mis puntos débiles (${weak.length})</button>` : ''}</div><p class='mut'>Vistos: ${seen}/${TIPS.length} · Entendidos: ${ok}</p></div>`
    + (weak.length ? `<div class='card' style='margin-top:14px'><h3>🎯 Tus puntos débiles</h3>${weak.map(x => `<div class='wk'><div class='row between'><b>${esc(x.t.title)}</b><button class='sec' data-a='one' data-id='${x.t.id}'>Repasar</button></div><small class='mut'>${esc(x.t.topic)}</small><div class='bar'><i style='width:${Math.min(100, x.s * 25)}%'></i></div></div>`).join('')}</div>` : (seen ? `<p class='mut center'>Aún no tienes puntos débiles. ¡Sigue así!</p>` : ''))
    + (seen ? `<div class='row center' style='margin-top:12px'><button class='ghost' data-a='reset'>Reiniciar mi progreso de tips</button></div>` : '');
}

function startDeck(kind) {
  const P = load(), weak = weakList(P).map(x => x.t), wid = new Set(weak.map(t => t.id));
  TV.deck = kind === 'weak' ? weak : [...shuffle(weak), ...shuffle(TIPS.filter(t => !wid.has(t.id) && !P[t.id])), ...shuffle(TIPS.filter(t => !wid.has(t.id) && P[t.id]))];
  TV.i = 0; TV.unk = []; showCard();
}

function showCard() {
  const t = TV.deck[TV.i];
  if (!t) return finish();
  TV.mode = 'deck'; $('#tipsInfo').textContent = `${TV.i + 1}/${TV.deck.length}`;
  body().innerHTML = `<div class='tdeck'><div class='tcard' id='tc'><div class='stamp ok'>ENTIENDO</div><div class='stamp no'>NO ENTIENDO</div><span class='tag'>${esc(t.topic)}</span><h2>${esc(t.title)}</h2><p class='tt'>${esc(t.tip)}</p>${fml(t.formula)}${exb(t.ex[0])}</div></div>`
    + `<div class='tbtns'><button class='no' data-a='no' title='No lo entiendo'>✗</button><button class='yes' data-a='yes' title='Lo entiendo'>✓</button></div><p class='mut center'>← no lo entiendo · lo entiendo →</p>`;
  bindSwipe($('#tc'));
}

function bindSwipe(el) {
  let sx = 0, dx = 0, drag = false;
  const stamps = v => { el.querySelector('.stamp.ok').style.opacity = Math.max(0, v / 120); el.querySelector('.stamp.no').style.opacity = Math.max(0, -v / 120); };
  el.onpointerdown = e => { drag = true; sx = e.clientX; el.setPointerCapture(e.pointerId); el.style.transition = 'none'; };
  el.onpointermove = e => { if (!drag) return; dx = e.clientX - sx; el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; stamps(dx); };
  el.onpointerup = el.onpointercancel = () => {
    if (!drag) return; drag = false; el.style.transition = 'transform .25s';
    if (dx > 110) fly(1); else if (dx < -110) fly(-1); else { el.style.transform = ''; stamps(0); }
    dx = 0;
  };
}

function fly(dir) {
  const el = $('#tc');
  if (!el || el.dataset.gone) return;
  el.dataset.gone = '1';
  el.style.transition = 'transform .25s, opacity .25s'; el.style.transform = `translateX(${dir * 700}px) rotate(${dir * 25}deg)`; el.style.opacity = '0';
  setTimeout(() => { if (TV.mode === 'deck') decide(dir > 0); }, 230);
}

function decide(ok) {
  const t = TV.deck[TV.i];
  markSwipe(t.id, ok);
  if (!ok) TV.unk.push(t);
  TV.i++; showCard();
}

function finish() {
  TV.mode = 'done'; $('#tipsInfo').textContent = '';
  const n = TV.deck.length, u = TV.unk.length;
  body().innerHTML = `<div class='card center'><div class='big'>🎉 Mazo terminado</div><p>Entendiste <b>${n - u}</b> de ${n}.</p>`
    + (u ? `<p class='mut'>Marcaste ${u} tips como difíciles. Vamos a repasarlos con explicación, ejemplos y ejercicios.</p><div class='row center'><button data-a='rev'>📖 Repasar ahora (${u})</button><button class='sec' data-a='home'>Más tarde</button></div>`
      : `<p class='mut'>¡Entendiste todo! Repite el mazo otro día para afianzarlo.</p><div class='row center'><button data-a='home'>Volver</button></div>`) + `</div>`;
}

const qz = (q, qi) => `<div class='qz'><p>${esc(q[0]).replace('___', `<b class='bl'>_____</b>`)}</p><div class='row'>${q[1].split('|').map((o, oi) => `<button class='sec qo' data-a='opt' data-qi='${qi}' data-oi='${oi}'>${esc(o)}</button>`).join('')}</div><div class='msg'></div></div>`;

function review() {
  const t = TV.unk[TV.k];
  if (!t) return end();
  TV.mode = 'review'; $('#tipsInfo').textContent = `${TV.k + 1}/${TV.unk.length}`;
  body().innerHTML = `<div class='ficha'><div class='fh'><span class='fe'>🔎</span><div><h3>${esc(t.title)}</h3><small>${esc(t.topic)}</small></div></div><div class='fbody'>`
    + `<div class='fsec'><div class='fl'>📖 Qué significa</div><p>${esc(t.why)}</p></div>`
    + `<div class='fsec'><div class='fl'>🧱 Fórmula</div>${fml(t.formula)}</div>`
    + `<div class='fsec'><div class='fl'>🧪 Ejemplos</div>${[...t.ex, ...t.more].map(exb).join('')}</div>`
    + `<div class='fsec'><div class='fl'>✍️ Ejercicios</div>${t.quiz.map(qz).join('')}</div>`
    + `<div class='fsec'><div class='fl'>🌐 Buscar más ejemplos</div>${links(t)}</div>`
    + `<div class='row' style='margin-top:12px'><button data-a='next'>${TV.k + 1 < TV.unk.length ? 'Siguiente tip →' : 'Terminar repaso'}</button></div></div></div>`;
}

function end() {
  TV.mode = 'done'; $('#tipsInfo').textContent = '';
  body().innerHTML = `<div class='card center'><div class='big'>✅ Repaso completo</div><p>Ejercicios correctos: <b>${TV.q.ok}</b> de ${TV.q.tot}.</p><p class='mut'>Los puntos que sigas fallando aparecerán en «Tus puntos débiles» para reforzarlos.</p><div class='row center'><button data-a='weak'>🎯 Reforzar ahora</button><button class='sec' data-a='home'>Inicio de Tips</button></div></div>`;
}

function answer(b) {
  const blk = b.closest('.qz');
  if (blk.dataset.done) return;
  blk.dataset.done = '1';
  const t = TV.unk[TV.k], q = t.quiz[+b.dataset.qi], good = +b.dataset.oi === q[2];
  markQuiz(t.id, good); TV.q.tot++; if (good) TV.q.ok++;
  blk.querySelectorAll('.qo').forEach((x, i) => { x.disabled = true; x.classList.remove('sec'); if (i === q[2]) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
  blk.querySelector('.msg').textContent = good ? '¡Correcto!' : 'La respuesta era: ' + q[1].split('|')[q[2]];
}

export function initTips() {
  $('#btnTips').onclick = () => { home(); screen('sTips'); };
  $('#tipsBack').onclick = () => { TV.mode = 'home'; screen('sMenu'); };
  body().onclick = e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'deck') startDeck('all');
    else if (a === 'weak') { if (!weakList(load()).length) { toast('¡No tienes puntos débiles!'); home(); } else startDeck('weak'); }
    else if (a === 'yes') fly(1);
    else if (a === 'no') fly(-1);
    else if (a === 'rev') { TV.k = 0; TV.q = {ok: 0, tot: 0}; review(); }
    else if (a === 'one') { TV.unk = [TIPS.find(t => t.id === b.dataset.id)]; TV.k = 0; TV.q = {ok: 0, tot: 0}; review(); }
    else if (a === 'next') { TV.k++; review(); window.scrollTo({top: 0}); }
    else if (a === 'opt') answer(b);
    else if (a === 'reset') { resetProgress(); home(); }
    else if (a === 'home') home();
  };
  document.addEventListener('keydown', e => {
    if (TV.mode !== 'deck' || !$('#sTips').classList.contains('on')) return;
    if (e.key === 'ArrowRight') fly(1);
    if (e.key === 'ArrowLeft') fly(-1);
  });
}
