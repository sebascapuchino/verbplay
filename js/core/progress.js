import {state} from './state.js';

// Progreso de los Tips (en el dispositivo, por jugador): qué tarjetas entiendes y cuáles te cuestan.
const key = () => 'vp_tips_' + (state.user ? state.user.id : 'anon');
export function load() { try { return JSON.parse(localStorage[key()] || '{}'); } catch (e) { return {}; } }
const save = d => { localStorage[key()] = JSON.stringify(d); };
const rec = (d, id) => d[id] || (d[id] = {u: null, qok: 0, qbad: 0, at: 0});

export function markSwipe(id, understood) { const d = load(), r = rec(d, id); r.u = understood; r.at = Date.now(); save(d); }
export function markQuiz(id, correct) { const d = load(), r = rec(d, id); if (correct) r.qok++; else r.qbad++; r.at = Date.now(); save(d); }

// Puntaje de debilidad: sube si marcaste «no entiendo» y con cada ejercicio fallado; baja con los aciertos. Mayor que 0 = punto débil.
export const weakScore = r => r ? (r.u === false ? 2 : 0) + r.qbad - r.qok : 0;
export function resetProgress() { localStorage.removeItem(key()); }
