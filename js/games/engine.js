import {$} from '../core/utils.js';
import {state, clearT} from '../core/state.js';
import {addPoints} from '../core/points.js';

// Utilidades comunes a todos los juegos.
export const G = () => $('#G');
export const info = t => { $('#gInfo').textContent = t; };
export const progress = (i, n) => `<div class='bar'><i style='width:${i / n * 100}%'></i></div>`;
export function endGame(title, pts, extra = '') {
  clearT(); state.curW = null; addPoints(pts); info('');
  G().innerHTML = `<div class='big'>🎉 ${title}</div><div class='big'>+${pts} puntos</div><p class='mut center'>${extra}</p><div class='row center'><button id='again'>Jugar otra vez</button><button class='sec' id='toMenu'>Menú</button></div>`;
  $('#again').onclick = () => state.replay && state.replay();
  $('#toMenu').onclick = () => state.back && state.back();
}
