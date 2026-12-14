// Estado compartido de la app (un solo objeto para evitar variables globales sueltas).
export const DEV = localStorage.vp_dev || (localStorage.vp_dev = 'd' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36));
export const state = {
  user: null,
  words: [],
  cfg: {rounds: 10, rushMax: 30, forms: [], areas: [], enabledTenses: null},
  pool: localStorage.vp_pool || 'general',
  level: localStorage.vp_level || '',
  curW: null,
  current: null,
  timers: [],
  replay: null,
  back: null
};
export const addT = t => { state.timers.push(t); return t; };
export const clearT = () => { state.timers.forEach(t => { clearInterval(t); clearTimeout(t); }); state.timers = []; };
