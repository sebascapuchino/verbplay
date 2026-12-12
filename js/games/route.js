import {$, esc, shuffle} from '../core/utils.js';
import {G, info, endGame} from './engine.js';
import {ROUTES} from '../data/routes.js';
import {TIPS} from '../data/tips.js';
import {bricks, colorText} from '../grammar/visual.js';
import {markPractice, routes, saveRoute} from '../core/progress.js';

// Rutas de un día: un personaje cuenta su día en escenas y tú completas cada frase. Cada fallo apunta a un tip (puntos débiles).
const stars = n => '⭐'.repeat(n) + '☆'.repeat(3 - n);
const tipOf = id => TIPS.find(t => t.id === id);
const low = x => x === 'I' ? x : x.toLowerCase();
const GAP = `<span class='gap'>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>`;

function css() {
  if (document.getElementById('routes-css')) return;
  const l = document.createElement('link');
  l.id = 'routes-css'; l.rel = 'stylesheet'; l.href = 'css/routes.css';
  document.head.appendChild(l);
}

export function run() {
  css();
  const R = routes();
  G().innerHTML = `<h3>🗺️ Elige tu ruta</h3><p class='mut'>Sigue el día de un personaje y completa cada escena. Al final ganas estrellas.</p>`
    + ROUTES.map(r => `<button class='rcard' data-r='${r.id}'><b>${r.emoji} ${esc(r.title)}</b><br><small class='mut'>${esc(r.about)}</small><div class='rstars'>${stars(R[r.id] || 0)}</div></button>`).join('');
  G().querySelectorAll('[data-r]').forEach(b => b.onclick = () => play(ROUTES.find(r => r.id === b.dataset.r)));
}

function play(r) {
  const N = r.scenes.length, res = [];
  let i = 0;
  const map = () => `<div class='rmap'>${r.scenes.map((s, k) => `<span class='rdot ${k < i ? (res[k].good ? 'done' : 'bad') : k === i ? 'now' : ''}' title='${esc(s.time)}'></span>`).join(`<span class='rline'></span>`)}</div>`;
  (function next() {
    if (i >= N) return finish(r, res);
    const s = r.scenes[i];
    let done = false;
    info(`${s.time} · ${i + 1}/${N}`);
    const head = `${map()}<div class='scene'><div class='stime'>${s.emoji} ${esc(s.time)}</div><div class='splace'>${esc(s.place)} · ${esc(r.hero)}</div>`;
    const resolve = (good, full) => {
      if (done) return;
      done = true;
      res[i] = {good, tip: s.tip};
      markPractice(s.tip, good);
      const t = tipOf(s.tip);
      $('#fb').innerHTML = `<div class='scene' style='border-left:5px solid ${good ? 'var(--ok)' : 'var(--bad)'}'><b>${good ? '✅ ¡Bien!' : '❌ Casi'}</b><div class='sline' style='font-size:1.15rem'>${colorText(full)}</div><p>${esc(s.why)}</p>${t ? bricks(t.formula) : ''}<div class='row' style='margin-top:8px'><button id='rNext'>${i + 1 < N ? 'Siguiente escena →' : 'Terminar ruta'}</button></div></div>`;
      $('#rNext').onclick = () => { i++; next(); };
    };
    if (s.type === 'choose') {
      const opts = s.opts.split('|');
      G().innerHTML = head + `<div class='sline'>${esc(s.text).replace('___', GAP)}</div><small class='mut'>${esc(s.es)}</small></div><div class='opts'>${opts.map((o, k) => `<button data-k='${k}'>${esc(o)}</button>`).join('')}</div><div id='fb'></div>`;
      G().querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        if (done) return;
        const good = +b.dataset.k === s.a;
        G().querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (+x.dataset.k === s.a) x.classList.add('right'); });
        if (!good) b.classList.add('wrong');
        resolve(good, s.text.replace('___', opts[s.a]));
      });
    } else if (s.type === 'type') {
      G().innerHTML = head + `<div class='sline'>${esc(s.text).replace('___', GAP)}</div><small class='mut'>${esc(s.es)}</small></div><input id='rIn' autocomplete='off' autocapitalize='off' placeholder='Escribe la palabra que falta'><div class='row' style='margin-top:10px'><button id='rGo'>Comprobar</button></div><div id='fb'></div>`;
      const inp = $('#rIn'); inp.focus();
      const go = () => {
        if (done) return;
        inp.disabled = true;
        resolve(s.ans.split('|').includes(inp.value.trim().toLowerCase()), s.text.split(' (')[0].replace('___', s.ans.split('|')[0]));
      };
      $('#rGo').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    } else {
      const words = s.build.split(' ').map(low), bank = shuffle(words.map((x, k) => ({x, k}))), chosen = [];
      G().innerHTML = head + `<div class='sline' style='font-size:1.1rem'>Arma la oración: <b>${esc(s.es)}</b></div></div>`
        + `<div id='built' class='row' style='min-height:56px;margin:14px 0;padding:10px;border:2px dashed #2f3868;border-radius:12px'></div><div id='bank' class='row center'></div><div class='msg center' id='rMsg'></div>`
        + `<div class='row center' style='margin-top:10px'><button class='sec' id='rClr'>Borrar</button><button id='rGo'>Comprobar</button></div><div id='fb'></div>`;
      const draw = () => {
        $('#built').innerHTML = chosen.map(k => `<span class='tag'>${esc(bank[k].x)}</span>`).join('');
        $('#bank').innerHTML = bank.map((b, k) => chosen.includes(k) ? '' : `<button class='sec' data-k='${k}'>${esc(b.x)}</button>`).join('');
        $('#bank').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (!done) { chosen.push(+b.dataset.k); draw(); } });
      };
      draw();
      $('#rClr').onclick = () => { if (!done) { chosen.length = 0; draw(); } };
      $('#rGo').onclick = () => {
        if (done) return;
        if (chosen.length < bank.length) { $('#rMsg').className = 'msg e center'; $('#rMsg').textContent = 'Usa todas las palabras.'; return; }
        resolve(chosen.map(k => bank[k].x).join(' ') === words.join(' '), s.build);
      };
    }
  })();
}

function finish(r, res) {
  const N = res.length, ok = res.filter(x => x.good).length, pct = ok / N, st = pct >= .9 ? 3 : pct >= .7 ? 2 : pct >= .4 ? 1 : 0;
  saveRoute(r.id, st);
  const weak = [...new Set(res.filter(x => !x.good).map(x => x.tip))].map(tipOf).filter(Boolean);
  endGame('Ruta completada', ok * 10 + st * 10, `<span class='rstars'>${stars(st)}</span><br>${ok} de ${N} escenas correctas.`
    + (weak.length ? `<br>Para repasar en 💡 Tips: ${weak.map(t => esc(t.title)).join(' · ')}` : `<br>¡Ruta perfecta!`));
}
