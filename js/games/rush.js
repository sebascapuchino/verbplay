import {$, esc, clean, shuffle} from '../core/utils.js';
import {state, addT} from '../core/state.js';
import {pool} from '../core/words.js';
import {G, info, endGame} from './engine.js';

export function run() {
  const ens = [...new Set(state.words.map(w => clean(w.en)))];
  const byL = {}; [...new Set(pool().map(w => clean(w.en)))].forEach(w => { if (/^[a-z]/.test(w)) (byL[w[0]] = byL[w[0]] || []).push(w); });
  let letters = Object.keys(byL).filter(l => byL[l].length >= 3); if (!letters.length) letters = Object.keys(byL);
  const ROUNDS = 5, order = shuffle(letters); let r = 0, total = 0;
  (function round() {
    if (r >= ROUNDS) return endGame('Contra el reloj', total, `${ROUNDS} rondas`);
    const L = order[r % order.length], cnt = byL[L].length, secs = Math.max(12, Math.min(state.cfg.rushMax, state.cfg.rushMax - cnt * 2));
    let c = 3; info(`Ronda ${r + 1}/${ROUNDS} · ⭐${total}`);
    G().innerHTML = `<div class='mut center'>¡Prepárate!</div><div class='big' id='cd' style='font-size:5rem'>${c}</div>`;
    const iv = addT(setInterval(() => { c--; if (c > 0) $('#cd').textContent = c; else { clearInterval(iv); play(); } }, 1000));
    function play() {
      let left = secs, done = false;
      G().innerHTML = `<div class='mut center'>Escribe 3 verbos en inglés que empiecen con</div><div class='big' style='font-size:5rem'>${esc(L.toUpperCase())}</div><div class='big timer' id='tl' style='font-size:1.6rem'>⏱ ${left}s</div><div class='opts'><input class='rin' autocomplete='off' autocapitalize='off' placeholder='Verbo 1'><input class='rin' autocomplete='off' autocapitalize='off' placeholder='Verbo 2'><input class='rin' autocomplete='off' autocapitalize='off' placeholder='Verbo 3'></div><div class='msg' id='rMsg'></div><div class='row' style='margin-top:10px'><button id='rGo'>Enviar</button></div>`;
      const ins = [...G().querySelectorAll('.rin')]; ins[0].focus();
      const valid = () => { const seen = new Set(); return ins.map(i => clean(i.value)).filter(v => { if (!v || v[0] !== L || !ens.includes(v) || seen.has(v)) return false; seen.add(v); return true; }); };
      const finish = () => {
        if (done) return; done = true; clearInterval(tv);
        const v = valid(), p = v.length * 10 + (v.length === 3 ? left : 0); total += p;
        G().innerHTML = `<div class='big'>${v.length}/3 verbos válidos</div><div class='big' style='font-size:1.2rem'>${esc(v.join(', ') || '—')}</div><div class='big'>+${p}</div>`;
        r++; addT(setTimeout(round, 1600));
      };
      const tv = addT(setInterval(() => { left--; const t = $('#tl'); if (t) t.textContent = '⏱ ' + left + 's'; if (left <= 0) finish(); }, 1000));
      $('#rGo').onclick = () => { if (valid().length < 3) { $('#rMsg').className = 'msg e'; $('#rMsg').textContent = `Válidos: ${valid().length}/3. Revisa que sean distintos y estén en la base de datos.`; } else finish(); };
      ins.forEach((i, k) => i.onkeydown = e => { if (e.key === 'Enter') (k < 2 ? ins[k + 1].focus() : $('#rGo').click()); });
    }
  })();
}
