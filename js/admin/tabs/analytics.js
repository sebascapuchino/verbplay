import {esc, norm, fdate} from '../../core/utils.js';
import {AD} from '../store.js';
import {skey} from '../../core/stats.js';
import {TENSES} from '../../grammar/tenses.js';
import {TIPS} from '../../data/tips.js';
import {GAMES} from '../../games/index.js';
import {tableHtml} from '../table.js';

// Análisis: debilidades por alumno y por grupo a partir de users/<id>.stats (ver docs/ANALISIS.md).
// Puntaje de debilidad = tasa de error suavizada hacia la tasa propia del alumno: (fallos + K·base) / (intentos + K).
// Solo se marca un punto débil con al menos MIN intentos y un error ≥ 25 %, para no alarmar por una sola respuesta.
export const filename = 'analisis';
const MIN = 4, K = 4, MODES = {aff: 'Afirmativas', neg: 'Negativas', q: 'Preguntas'};
let SEL = null;

function css() {
  if (document.getElementById('an-css')) return;
  const l = document.createElement('link');
  l.id = 'an-css'; l.rel = 'stylesheet'; l.href = 'css/analytics.css';
  document.head.appendChild(l);
}

const num = v => +v || 0;
const S = u => u.stats || {};
const P = v => v == null ? '—' : Math.round(v * 100) + ' %';
const tenseName = id => { const t = TENSES.find(x => skey(x.id) === id); return t ? t.name : id; };
const topicName = id => { const t = TIPS.find(x => skey(x.id) === id); return t ? t.title : id; };
const gameName = id => { const g = GAMES.find(x => skey(x.k) === id); return g ? g.e + ' ' + g.t : id; };
const comboName = id => { const i = id.lastIndexOf('_'); return tenseName(id.slice(0, i)) + ' · ' + (MODES[id.slice(i + 1)] || id.slice(i + 1)); };
const modeName = id => MODES[id] || id;

const daysSince = u => { const d = u.lastSeen && u.lastSeen.toDate ? u.lastSeen.toDate() : null; return d ? Math.floor((Date.now() - d.getTime()) / 864e5) : null; };

function totals(u) {
  let n = 0, ok = 0, t = 0, p = 0;
  Object.values(S(u).g || {}).forEach(o => { n += num(o.n); ok += num(o.ok); t += num(o.t); p += num(o.p); });
  return {n, ok, t, p};
}

function rank(map, label) {
  const items = Object.entries(map).map(([id, o]) => ({id, name: label(id), ok: num(o.ok), t: num(o.t)})).filter(x => x.t > 0);
  const t = items.reduce((a, x) => a + x.t, 0), bad = items.reduce((a, x) => a + x.t - x.ok, 0), base = t ? bad / t : .3;
  return items.map(x => ({...x, err: ((x.t - x.ok) + K * base) / (x.t + K)})).sort((a, b) => b.err - a.err || b.t - a.t);
}
const flagged = list => list.filter(x => x.t >= MIN && x.err >= .25 && x.ok / x.t < .8);
const sev = e => e >= .5 ? '🔴 Alta' : e >= .35 ? '🟠 Media' : '🟡 Leve';

function trend(u) {
  const now = new Date(); let a = {ok: 0, t: 0}, b = {ok: 0, t: 0};
  Object.entries(S(u).d || {}).forEach(([k, o]) => {
    const age = Math.floor((now - new Date(+k.slice(1, 5), +k.slice(5, 7) - 1, +k.slice(7, 9))) / 864e5), x = age < 7 ? a : age < 14 ? b : null;
    if (x) { x.ok += num(o.ok); x.t += num(o.t); }
  });
  if (a.t < 5 || b.t < 5) return '—';
  const d = a.ok / a.t - b.ok / b.t;
  return d > .08 ? '▲ Mejora' : d < -.08 ? '▼ Baja' : '= Estable';
}

function mainWeak(u) {
  const s = S(u), c = [flagged(rank(s.c || {}, comboName))[0], flagged(rank(s.k || {}, topicName))[0], flagged(rank(s.t || {}, tenseName))[0]].filter(Boolean);
  return c.sort((a, b) => b.err - a.err)[0] || null;
}

export const rows = q => AD.users.filter(u => norm(u.name).includes(q)).map(u => {
  const T = totals(u), w = mainWeak(u), d = daysSince(u);
  return {id: u.id, Nombre: u.name, Partidas: T.n, Respuestas: T.t, Acierto: T.t ? P(T.ok / T.t) : '—', 'Última práctica': d == null ? '—' : d === 0 ? 'Hoy' : 'hace ' + d + ' d', 'Punto débil': w ? w.name : (T.t < 10 ? 'Pocos datos' : 'Sin debilidades'), Tendencia: trend(u)};
}).sort((a, b) => b.Respuestas - a.Respuestas);

function barRow(name, ok, t, extra) {
  const p = t ? ok / t : 0, col = p >= .8 ? 'var(--ok)' : p >= .6 ? 'var(--warn)' : 'var(--bad)';
  return `<div class='an-row'><div>${esc(name)}${extra || ''}</div><div class='an-bar'><i style='width:${Math.round(p * 100)}%;background:${col}'></i></div><div class='an-p'>${P(t ? p : null)} <small class='mut'>(${ok}/${t})</small></div></div>`;
}
const sec = (title, inner) => `<h3 class='an-h'>${title}</h3>${inner}`;
const none = txt => `<p class='mut'>${txt}</p>`;
const weakRows = (list, n = 6) => list.length ? list.slice(0, n).map(x => barRow(x.name, x.ok, x.t, ` <small class='mut'>${sev(x.err)}</small>`)).join('') : none(`Sin debilidades claras todavía (hacen falta al menos ${MIN} respuestas por tema).`);
const allRows = (map, label, n = 12, extra) => { const l = rank(map, label).sort((a, b) => b.t - a.t).slice(0, n); return l.length ? l.map(x => barRow(x.name, x.ok, x.t, extra ? extra(x.id) : '')).join('') : none('Sin datos todavía.'); };
const gamesRows = map => {
  const l = Object.entries(map).map(([id, o]) => ({id, n: num(o.n), ok: num(o.ok), t: num(o.t), p: num(o.p)})).sort((a, b) => b.n - a.n).slice(0, 10);
  return l.length ? l.map(x => barRow(gameName(x.id), x.ok, x.t, ` <small class='mut'>· ${x.n} partidas · ${x.p} pts</small>`)).join('') : none('Sin partidas registradas todavía.');
};
const cards = items => `<div class='an-top'>${items.map(([n, l]) => `<div class='an-card'><b>${n}</b><span class='mut'>${esc(l)}</span></div>`).join('')}</div>`;

function advice(u) {
  const s = S(u), T = totals(u), out = [];
  flagged(rank(s.c || {}, comboName)).slice(0, 3).forEach(x => out.push(`Practicar «${x.name}»: ${P(x.ok / x.t)} de acierto en ${x.t} intentos. Sugerencia: Conjugador, Arma la oración o Auxiliares con ese tiempo.`));
  flagged(rank(s.k || {}, topicName)).slice(0, 3).forEach(x => out.push(`Repasar el tema «${x.name}» (${P(x.ok / x.t)} en ${x.t} intentos). Sugerencia: Tips y la Ruta de un día.`));
  flagged(rank(s.g || {}, gameName)).slice(0, 2).forEach(x => out.push(`En ${x.name} acierta solo ${P(x.ok / x.t)} (${x.t} respuestas).`));
  if (!out.length) out.push(T.t < 10 ? 'Aún hay pocos datos (menos de 10 respuestas registradas).' : 'No se detectan debilidades claras. ¡Buen trabajo!');
  return out.map(x => `<div class='an-tip'>${esc(x)}</div>`).join('');
}

function detail(u) {
  const s = S(u), T = totals(u), d = daysSince(u), sw = s.s || {};
  const days = Object.entries(s.d || {}).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 14).map(([k, o]) => `<span class='tag'>${k.slice(7, 9)}/${k.slice(5, 7)}: ${num(o.ok)}/${num(o.t)}</span>`).join('');
  return `<button class='sec' data-an=''>← Volver al grupo</button><h2>${esc(u.name)}</h2>`
    + cards([[T.n, 'partidas'], [T.t, 'respuestas'], [T.t ? P(T.ok / T.t) : '—', 'acierto global'], [trend(u), 'tendencia (7 días)'], [d == null ? '—' : d === 0 ? 'Hoy' : 'hace ' + d + ' d', 'última práctica']])
    + sec('🎯 Qué reforzar', advice(u))
    + sec('🎮 Juegos más jugados', gamesRows(s.g || {}))
    + sec('⏱️ Acierto por tiempo verbal', allRows(s.t || {}, tenseName))
    + sec('🔀 Afirmativas, negativas y preguntas', allRows(s.m || {}, modeName))
    + sec('🧩 Combinaciones más débiles (tiempo · tipo)', weakRows(flagged(rank(s.c || {}, comboName)), 8))
    + sec('💡 Temas de gramática (Tips y Rutas)', allRows(s.k || {}, topicName, 12, id => sw[id] && sw[id].n ? ` <small class='mut'>· «no entiendo» ×${sw[id].n}</small>` : ''))
    + (days ? sec('📅 Últimos días (aciertos/respuestas)', `<div>${days}</div>`) : '');
}

function merge(users, key) {
  const out = {};
  users.forEach(u => Object.entries(S(u)[key] || {}).forEach(([id, o]) => {
    const x = out[id] || (out[id] = {ok: 0, t: 0, n: 0, p: 0});
    x.ok += num(o.ok); x.t += num(o.t); x.n += num(o.n); x.p += num(o.p);
  }));
  return out;
}

function group(users) {
  const withData = users.filter(u => totals(u).t > 0), T = withData.reduce((a, u) => { const t = totals(u); return {ok: a.ok + t.ok, t: a.t + t.t, n: a.n + t.n}; }, {ok: 0, t: 0, n: 0});
  const low = withData.filter(u => { const t = totals(u); return t.t >= 10 && t.ok / t.t < .6; });
  const idle = users.filter(u => { const d = daysSince(u); return d != null && d >= 7; });
  const who = l => l.length ? l.map(u => `<button class='sec' data-an='${esc(u.id)}'>${esc(u.name)}</button>`).join(' ') : none('Ninguno.');
  return cards([[users.length, 'alumnos'], [withData.length, 'con práctica registrada'], [T.n, 'partidas'], [T.t ? P(T.ok / T.t) : '—', 'acierto del grupo']])
    + (withData.length ? '' : none('Todavía no hay datos de práctica: se registran desde que los alumnos juegan con esta versión.'))
    + sec('👥 Alumnos', tableHtml(rows(''), r => `<button class='sec' data-an='${esc(r.id)}'>Ver detalle</button>`))
    + sec('🚨 Temas donde más falla el grupo', weakRows(flagged(rank(merge(users, 'k'), topicName)), 6))
    + sec('⏱️ Tiempos y tipos más débiles del grupo', weakRows(flagged(rank(merge(users, 'c'), comboName)), 6))
    + sec('🎮 Juegos más jugados', gamesRows(merge(users, 'g')))
    + sec('⚠️ Necesitan apoyo (menos de 60 % con 10+ respuestas)', `<div class='an-who'>${who(low)}</div>`)
    + sec('💤 Sin practicar hace 7 días o más', `<div class='an-who'>${who(idle)}</div>`);
}

export function render(body, q) {
  css();
  const u = SEL && AD.users.find(x => x.id === SEL);
  if (!u) SEL = null;
  body.innerHTML = u ? detail(u) : group(AD.users.filter(x => norm(x.name).includes(q)));
  body.onclick = e => { const b = e.target.closest('[data-an]'); if (!b) return; SEL = b.dataset.an || null; render(body, q); };
}
