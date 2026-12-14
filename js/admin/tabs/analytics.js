import {esc, norm, fdate} from '../../core/utils.js';
import {AD} from '../store.js';
import {skey} from '../../core/stats.js';
import {TENSES} from '../../grammar/tenses.js';
import {TIPS} from '../../data/tips.js';
import {GAMES} from '../../games/index.js';

export const filename = 'analisis';
const modes = {aff: 'Afirmativas', neg: 'Negativas', q: 'Preguntas'};
const label = (list, key, field) => id => list.find(x => skey(x[key]) === id)?.[field] || id;
const tense = label(TENSES, 'id', 'name');
const tip = label(TIPS, 'id', 'title');
const game = label(GAMES, 'k', 't');
const combo = id => { const i = id.lastIndexOf('_'); return i < 0 ? id : `${tense(id.slice(0, i))} · ${modes[id.slice(i + 1)] || id.slice(i + 1)}`; };
const count = x => Number.isSafeInteger(x) && x >= 0 ? x : 0;
const stats = u => u.stats || {};
const pct = (ok, t) => t ? `${Math.round(100 * ok / t)} %` : 'Sin medición';
const match = q => AD.users.filter(u => norm(u.name || '').includes(q));
const games = u => Object.entries(stats(u).g || {}).map(([id, v]) => ({name:game(id), n:count(v?.n), t:count(v?.t), ok:Math.min(count(v?.ok),count(v?.t))})).sort((a,b) => b.n-a.n);
const totals = u => games(u).reduce((a,b) => ({n:a.n+b.n,t:a.t+b.t,ok:a.ok+b.ok}),{n:0,t:0,ok:0});
const topics = [['t',tense],['c',combo]];
function measures(users, key, name) {
  const map = new Map();
  for (const u of users) for (const [id,v] of Object.entries(stats(u)[key] || {})) {
    const t = count(v?.t);
    if (!t) continue;
    const a = map.get(id) || {name:name(id),t:0,ok:0,students:0};
    a.t += t; a.ok += Math.min(count(v?.ok),t); a.students++; map.set(id,a);
  }
  return [...map.values()];
}
function highlights(users, group) {
  const list = topics.flatMap(([k,l]) => measures(users,k,l)).filter(x => x.t >= (group ? 10 : 4) && x.students >= (group ? 2 : 1));
  const ratio = x => x.ok/x.t;
  return {strong:list.filter(x=>ratio(x)>=.8).sort((a,b)=>ratio(b)-ratio(a)||b.t-a.t).slice(0,3), weak:list.filter(x=>ratio(x)<.65).sort((a,b)=>ratio(a)-ratio(b)||b.t-a.t).slice(0,3)};
}
const msg = s => `<p class='mut'>${esc(s)}</p>`;
const panel = (title, html) => `<section class='an-card'><h3>${title}</h3>${html}</section>`;
const list = (items, render, empty) => items.length ? `<ul>${items.map(x=>`<li>${render(x)}</li>`).join('')}</ul>` : msg(empty);
const metric = (x, group=false) => `${esc(x.name)}: ${pct(x.ok,x.t)} (${x.ok}/${x.t})${group ? ` · ${x.students} estudiantes` : ''}`;
const person = u => `<button class='sec' data-student='${esc(u.id)}'>${esc(u.name)}</button>`;
let selected = null;

export const rows = q => match(q).map(u => {const a=totals(u);return {id:u.id,Nombre:u.name,Partidas:a.n,Respuestas:a.t,Acierto:pct(a.ok,a.t),'Último registro':fdate(u.lastSeen)};});

function classroom(users, visible) {
  const {strong,weak}=highlights(users,true), limited=users.filter(u=>totals(u).t<10 && !topics.some(([k,l])=>measures([u],k,l).some(x=>x.t>=4)));
  return `<h2>Resumen del salón</h2>${msg(`${users.length} estudiantes · indicadores basados en la práctica registrada`)}<div class='an-top'>`
    + panel('Fortalezas',list(strong,x=>metric(x,true),'Aún no hay fortalezas con suficientes respuestas.'))
    + panel('Para reforzar',list(weak,x=>metric(x,true),'Aún no hay dificultades compartidas con suficientes respuestas.'))
    + panel('Falta práctica',msg(`${limited.length} estudiantes con pocos datos. Esto no indica bajo rendimiento.`))
    + `</div><h3>Estudiantes</h3>${msg('Usa el buscador del panel y selecciona un nombre para abrir su ficha.')}`
    + list([...visible].sort((a,b)=>String(a.name).localeCompare(String(b.name),'es')),person,'No se encontraron estudiantes.');
}

function profile(u) {
  const {strong,weak}=highlights([u],false), a=totals(u);
  const sections=[...topics,['m',id=>modes[id]||id],['k',tip]].map(([k,l])=>panel(({t:'Tiempos',c:'Tiempo y tipo de oración',m:'Tipos de oración',k:'Tips, Rutas y Verbos'})[k],(k==='k'?msg('Estos contadores pueden incluir autoevaluaciones de Tips.'): '')+list(measures([u],k,l).sort((a,b)=>b.t-a.t),x=>metric(x),'Sin datos.'))).join('');
  return `<button class='sec' data-student=''>← Volver al salón</button><h2>${esc(u.name)}</h2>`
    + msg(`Último registro: ${fdate(u.lastSeen)} · ${a.n} partidas registradas · ${pct(a.ok,a.t)} en ${a.t} respuestas contabilizadas`)
    + `<div class='an-top'>${panel('Fortalezas',list(strong,x=>metric(x),'Aún no hay fortalezas con suficientes respuestas.'))}${panel('Para reforzar',list(weak,x=>metric(x),'Aún no hay dificultades claras con suficientes respuestas.'))}</div>`
    + `<details><summary>Ver juegos y resultados detallados</summary><div class='an-top'>${panel('Juegos registrados',list(games(u),x=>`${esc(x.name)}: ${x.n} partidas · ${pct(x.ok,x.t)}${x.t?` (${x.ok}/${x.t})`:''}`,'Sin partidas registradas.'))}${sections}</div></details>`;
}

export function render(body,q) {
  if (!document.getElementById('an-css')) {
    const l=document.createElement('link'); l.id='an-css'; l.rel='stylesheet'; l.href='css/analytics.css'; document.head.appendChild(l);
  }
  const u=AD.users.find(x=>x.id===selected);
  body.innerHTML=u?profile(u):classroom(AD.users,match(q));
  body.onclick=e=>{const b=e.target.closest('[data-student]');if(!b)return;selected=b.dataset.student||null;render(body,q);body.querySelector(selected?'[data-student]':'h2')?.focus();};
}
