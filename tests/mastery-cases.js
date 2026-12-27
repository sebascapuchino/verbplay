// Pruebas de la memoria de dominio (cajas de repaso). Usan un perfil temporal y lo borran al terminar.
if (typeof localStorage === 'undefined') globalThis.localStorage = {removeItem(k) { delete this[k]; }};

const DAY = 864e5;
async function withProfile(fn) {
  const {state} = await import('../js/core/state.js'), M = await import('../js/core/mastery.js');
  const prev = state.user; state.user = {id: '__prueba__'}; M.clearMastery();
  try { await fn(M, state); } finally { M.clearMastery(); state.user = prev; }
}
const eq = (a, b, msg) => { if (a !== b) throw new Error(`${msg}: esperado ${b}, salió ${a}`); };

export const cases = [
  ['Memoria: identificadores de vocabulario, verbo y regla', () => withProfile(M => {
    eq(M.wid({en: 'to Go'}), 'w:go', 'wid'); eq(M.cid('go to school'), 'c:go', 'cid'); eq(M.gid('past_simple', 'neg'), 'g:past_simple|neg', 'gid');
  })],
  ['Memoria: cada acierto sube una caja y aleja el repaso', () => withProfile(M => {
    const t = 1e12; let r = M.record('w:go', true, t);
    eq(r.box, 1, 'caja 1'); eq(r.due, t + DAY, 'repaso 1 día');
    r = M.record('w:go', true, t); eq(r.box, 2, 'caja 2'); eq(r.due, t + 2 * DAY, 'repaso 2 días');
    r = M.record('w:go', true, t); eq(r.box, 3, 'caja 3'); eq(r.due, t + 4 * DAY, 'repaso 4 días');
    eq(M.isDue('w:go', t), false, 'no toca todavía'); eq(M.isDue('w:go', t + 4 * DAY), true, 'toca a los 4 días');
  })],
  ['Memoria: un fallo vuelve a la caja 0 y toca repasar ya', () => withProfile(M => {
    const t = 1e12; M.record('c:run', true, t); M.record('c:run', true, t); const r = M.record('c:run', false, t);
    eq(r.box, 0, 'caja'); eq(r.due, t, 'repaso inmediato'); eq(r.ok, 2, 'aciertos'); eq(r.bad, 1, 'fallos'); eq(M.isDue('c:run', t), true, 'toca ya');
  })],
  ['Memoria: la caja no pasa de la última', () => withProfile(M => {
    const t = 1e12; let r; for (let k = 0; k < 12; k++) r = M.record('g:past_simple|q', true, t);
    eq(r.box, M.GAPS.length - 1, 'caja máxima'); eq(r.due, t + 32 * DAY, 'repaso a 32 días');
  })],
  ['Memoria: cada estudiante tiene su propio registro', () => withProfile((M, state) => {
    M.record('w:go', true);
    state.user = {id: '__prueba2__'}; eq(M.getMastery('w:go'), null, 'otro estudiante'); M.clearMastery();
    state.user = {id: '__prueba__'}; eq(M.getMastery('w:go').ok, 1, 'el primero conserva lo suyo');
  })],
  ['Memoria: lo que nunca se practicó cuenta como pendiente', () => withProfile(M => { eq(M.isDue('w:nunca'), true, 'nuevo'); })]
];
