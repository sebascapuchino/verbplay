import {state} from './state.js';
import {track, swipe} from './stats.js';

// Progreso de Tips y Rutas (en el dispositivo, por jugador): qué tarjetas entiendes, cuáles te cuestan y las estrellas de cada ruta.
// Además, cada respuesta se anota en el rastreo (stats.js) para que el admin vea las debilidades.
const key = () => 'vp_tips_' + (state.user ? state.user.id : 'anon');
export function load() { try { return JSON.parse(localStorage[key()] || '{}'); } catch (e) { return {}; } }
const save = d => { localStorage[key()] = JSON.stringify(d); };
const rec = (d, id) => d[id] || (d[id] = {u: null, qok: 0, qbad: 0, at: 0});

export function markSwipe(id, understood) { const d = load(), r = rec(d, id); r.u = understood; r.at = Date.now(); save(d); swipe(id, understood); }
export function markQuiz(id, correct) { const d = load(), r = rec(d, id); if (correct) r.qok++; else r.qbad++; r.at = Date.now(); save(d); track(correct, {topic: id}); }

// Práctica en otros juegos (rutas): un fallo siempre cuenta; un acierto solo suma si el tip ya existía.
export function markPractice(id, correct) {
  track(correct, {topic: id});
  const d = load();
  if (correct && !d[id]) return;
  const r = rec(d, id);
  if (correct) r.qok++; else r.qbad++;
  r.at = Date.now(); save(d);
}

// Puntaje de debilidad: sube si marcaste «no entiendo» y con cada ejercicio fallado; baja con los aciertos. Mayor que 0 = punto débil.
export const weakScore = r => r ? (r.u === false ? 2 : 0) + r.qbad - r.qok : 0;
export function resetProgress() { localStorage.removeItem(key()); }

// Estrellas por ruta (la mejor marca).
const rkey = () => 'vp_routes_' + (state.user ? state.user.id : 'anon');
export function routes() { try { return JSON.parse(localStorage[rkey()] || '{}'); } catch (e) { return {}; } }
export function saveRoute(id, stars) { const r = routes(); r[id] = Math.max(r[id] || 0, stars); localStorage[rkey()] = JSON.stringify(r); }
