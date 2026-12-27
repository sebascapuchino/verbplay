import {$} from '../core/utils.js';
import {state, clearT, addT} from '../core/state.js';
import {addPoints} from '../core/points.js';
import {recordGame} from '../core/stats.js';

// Utilidades comunes a todos los juegos.
export const G = () => $('#G');
export const info = t => { $('#gInfo').textContent = t; };
export const progress = (i, n) => `<div class='bar'><i style='width:${i / n * 100}%'></i></div>`;

// Tras responder: un acierto pasa solo a la siguiente pregunta; un fallo espera el botón «Siguiente»
// para que se pueda leer la corrección con calma. last = true si era la última pregunta (el botón dice «Terminar»).
export function afterAnswer(good, go, ms = 1100, last = false) {
  if (good) { addT(setTimeout(go, ms)); return; }
  const row = document.createElement('div'), b = document.createElement('button');
  row.className = 'row center'; row.style.marginTop = '14px';
  b.textContent = last ? 'Terminar' : 'Siguiente';
  let used = false;
  b.onclick = () => { if (!used) { used = true; go(); } };
  row.append(b); G().append(row); b.focus();
}

// Al terminar, se anota la partida en el rastreo: el texto extra con la forma «X de Y» aporta aciertos y total.
export function endGame(title, pts, extra = '') {
  clearT(); state.curW = null; addPoints(pts); info('');
  const m = /(\d+)\s+de\s+(\d+)/.exec(String(extra));
  recordGame(state.current, m ? +m[1] : 0, m ? +m[2] : 0, pts);
  G().innerHTML = `<div class='big'>🎉 ${title}</div><div class='big'>+${pts} puntos</div><p class='mut center'>${extra}</p><div class='row center'><button id='again'>Jugar otra vez</button><button class='sec' id='toMenu'>Menú</button></div>`;
  $('#again').onclick = () => state.replay && state.replay();
  $('#toMenu').onclick = () => state.back && state.back();
}
