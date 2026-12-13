import {$} from '../core/utils.js';
import {state, clearT} from '../core/state.js';
import {addPoints} from '../core/points.js';
import {recordGame} from '../core/stats.js';

// Utilidades comunes a todos los juegos.
export const G = () => $('#G');
export const info = t => { $('#gInfo').textContent = t; };
export const progress = (i, n) => `<div class='bar'><i style='width:${i / n * 100}%'></i></div>`;
// Al terminar, se anota la partida en el rastreo: el texto extra con la forma «X de Y» aporta aciertos y total.
export function endGame(title, pts, extra = '') {
  clearT(); state.curW = null; addPoints(pts); info('');
  const m = /(\d+)\s+de\s+(\d+)/.exec(String(extra));
  recordGame(state.current, m ? +m[1] : 0, m ? +m[2] : 0, pts);
  G().innerHTML = `<div class='big'>🎉 ${title}</div><div class='big'>+${pts} puntos</div><p class='mut center'>${extra}</p><div class='row center'><button id='again'>Jugar otra vez</button><button class='sec' id='toMenu'>Menú</button></div>`;
  $('#again').onclick = () => state.replay && state.replay();
  $('#toMenu').onclick = () => state.back && state.back();
}
