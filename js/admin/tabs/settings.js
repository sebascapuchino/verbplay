import {$, toast} from '../../core/utils.js';
import {state} from '../../core/state.js';
import {saveCfg} from '../store.js';

// Ajustes de juego: preguntas por partida y tiempo máximo del contra el reloj.
export function render(body) {
  const c = state.cfg;
  body.innerHTML = `<h3>Ajustes de juego</h3><label>Preguntas por partida</label><input id='cfgR' type='number' min='3' max='30' value='${c.rounds}'><div style='height:8px'></div>`
    + `<label>Tiempo máximo contra el reloj (segundos)</label><input id='cfgT' type='number' min='12' max='90' value='${c.rushMax}'><div class='row' style='margin-top:12px'><button data-a='save'>Guardar</button></div>`;
  body.onclick = async e => {
    if (!e.target.closest('[data-a]')) return;
    try { await saveCfg({rounds: +$('#cfgR').value || 10, rushMax: +$('#cfgT').value || 30}); toast('Ajustes guardados'); }
    catch (err) { toast('Error: ' + (err.code || err.message)); }
  };
}
