import {$, esc, norm, clean, slug, fdate, toast, openModal, closeModal} from '../core/utils.js';
import {state} from '../core/state.js';
import {FB, auth, db, fs, signInWithEmailAndPassword, signOut} from '../core/firebase.js';
import {loadWords, areaLabel, areaOptions} from '../core/words.js';
import {SEED} from '../data/seed.js';
import {DEFAULT_AREAS} from '../data/areas.js';
import {DEFAULT_FORMS} from '../data/forms.js';
import {enForm, esForm, autoForms} from '../grammar/conjugator.js';
import {TENSES, DEFAULT_ENABLED} from '../grammar/tenses.js';

// Panel de administración. Se abre con 5 clics rápidos en el logo + login de Firebase (cuenta listada en la colección admins).
const AD = {users: [], words: [], reports: [], tab: 'u'};
const TABS = {U: 'u', W: 'w', R: 'r', A: 'a', F: 'f', G: 'g', S: 's'};
const openReports = () => AD.reports.filter(r => r.status === 'open').length;
const upd = (col, id, data) => fs.updateDoc(fs.doc(db, col, id), data);
const del = (col, id) => fs.deleteDoc(fs.doc(db, col, id));

async function saveCfg(patch) {
  await fs.setDoc(fs.doc(db, 'config', 'settings'), patch, {merge: true});
  Object.assign(state.cfg, patch);
  document.dispatchEvent(new Event('vp:words'));
}

async function adLoad() {
  try {
    const g = n => fs.getDocs(fs.collection(db, n));
    const [u, w, r] = await Promise.all([g('users'), g('words'), g('reports')]);
    AD.users = u.docs.map(d => ({id: d.id, ...d.data()}));
    AD.words = w.docs.map(d => ({id: d.id, ...d.data()}));
    AD.reports = r.docs.map(d => ({id: d.id, ...d.data()}));
    await loadWords();
  } catch (e) { toast('Error al cargar datos: ' + (e.code || e.message)); }
  render();
}

const bySecs = (a, b) => ((b.createdAt && b.createdAt.seconds) || 0) - ((a.createdAt && a.createdAt.seconds) || 0);

function rows() {
  const q = norm($('#adSearch').value);
  if (AD.tab === 'u') return AD.users.filter(u => norm(u.name).includes(q)).sort((a, b) => (b.points || 0) - (a.points || 0))
    .map(u => ({id: u.id, Nombre: u.name, Registro: fdate(u.createdAt), Puntos: u.points || 0, Sesiones: u.sessions || 0, 'Última entrada': fdate(u.lastSeen), Dispositivos: (u.devices || []).length, 'Otro dispositivo': u.multiDevice ? 'Sí' : 'No', 'Palabras agregadas': AD.words.filter(w => w.addedById === u.id).length}));
  if (AD.tab === 'w') return AD.words.filter(w => norm(w.es + ' ' + w.en + ' ' + w.addedBy + ' ' + (w.area || '')).includes(q)).sort(bySecs)
    .map(w => ({id: w.id, Español: w.es, Inglés: w.en, Área: w.area ? areaLabel(w.area) : 'General', 'Agregada por': w.addedBy, Fecha: fdate(w.createdAt)}));
  if (AD.tab === 'r') return AD.reports.filter(r => norm(r.es + ' ' + r.en + ' ' + r.note + ' ' + r.by).includes(q)).sort(bySecs)
    .map(r => ({id: r.id, Palabra: (r.en || r.es) ? `${r.es} = ${r.en}` : '(general)', Nota: r.note, 'Reportado por': r.by, Fecha: fdate(r.createdAt), Estado: r.status === 'open' ? 'Abierto' : 'Resuelto'}));
  return [];
}

function render() {
  Object.entries(TABS).forEach(([K, k]) => $('#tab' + K).className = AD.tab === k ? '' : 'sec');
  $('#tabR').textContent = 'Errores' + (openReports() ? ` (${openReports()})` : '');
  const b = $('#adBody');
  if (AD.tab === 's') return tabSettings(b);
  if (AD.tab === 'a') return tabAreas(b);
  if (AD.tab === 'f') return tabForms(b);
  if (AD.tab === 'g') return tabGrammar(b);
  tabTable(b);
}

function tabSettings(b) {
  const c = state.cfg;
  b.innerHTML = `<h3>Ajustes de juego</h3><label>Preguntas por partida</label><input id='cfgR' type='number' min='3' max='30' value='${c.rounds}'><div style='height:8px'></div><label>Tiempo máximo contra el reloj (segundos)</label><input id='cfgT' type='number' min='12' max='90' value='${c.rushMax}'><div class='row' style='margin-top:12px'><button id='cfgSave'>Guardar</button></div>`;
  $('#cfgSave').onclick = async () => { try { await saveCfg({rounds: +$('#cfgR').value || 10, rushMax: +$('#cfgT').value || 30}); toast('Ajustes guardados'); } catch (e) { toast('No se pudo guardar'); } };
}

function tabAreas(b) {
  const c = state.cfg;
  b.innerHTML = `<h3>Carpetas de verbos específicos</h3><p class='mut'>Cada carpeta agrupa verbos de un área. Aparecen en el diccionario (Específicos) y en «Practicar con». Asigna el área de una palabra desde ✏️ en la pestaña Palabras.</p>
    <table><thead><tr><th>Carpeta</th><th>Clave</th><th>Palabras</th><th></th></tr></thead><tbody>${c.areas.map(a => `<tr><td>${esc(a.emoji || '🗂')} ${esc(a.label)}</td><td>${esc(a.key)}</td><td>${state.words.filter(w => w.area === a.key).length}</td><td>${DEFAULT_AREAS.some(d => d.key === a.key) ? "<small class='mut'>Base</small>" : `<button class='bad' data-da='${esc(a.key)}'>🗑</button>`}</td></tr>`).join('')}</tbody></table>
    <h4>Nueva carpeta</h4><div class='row'><input id='aEmoji' placeholder='😀' style='max-width:80px'><input id='aKey' placeholder='clave (ej. medicine)' style='max-width:200px'><input id='aLabel' placeholder='Nombre (ej. Medicina)' style='max-width:260px'><button id='aAdd' class='ok'>Crear</button></div><div class='msg' id='aMsg'></div>`;
  $('#aAdd').onclick = async () => {
    const key = slug($('#aKey').value).replace(/-/g, '_'), label = $('#aLabel').value.trim();
    if (!key || !label || c.areas.some(a => a.key === key)) { $('#aMsg').className = 'msg e'; $('#aMsg').textContent = 'Clave y nombre únicos obligatorios.'; return; }
    try { await saveCfg({areas: [...c.areas, {key, label, emoji: $('#aEmoji').value.trim() || '🗂'}]}); toast('Carpeta creada'); render(); } catch (e) { toast('No se pudo guardar'); }
  };
  b.querySelectorAll('[data-da]').forEach(x => x.onclick = async () => {
    if (!confirm('¿Eliminar la carpeta? Las palabras no se borran.')) return;
    try { await saveCfg({areas: c.areas.filter(a => a.key !== x.dataset.da)}); render(); } catch (e) { toast('No se pudo guardar'); }
  });
}

// Formas que se muestran en las tarjetas del diccionario (pasado, participio, gerundio u otras que crees).
function tabForms(b) {
  const c = state.cfg;
  b.innerHTML = `<h3>Formas del diccionario</h3><p class='mut'>Habilita una forma para mostrarla en cada tarjeta. Las automáticas usan reglas para verbos regulares; revisa los irregulares.</p>
    ${c.forms.map(t => `<div class='row' style='margin:8px 0'><label><input type='checkbox' style='width:auto' data-t='${esc(t.key)}' ${t.enabled ? 'checked' : ''}> <b>${esc(t.label)}</b> <small class='mut'>(${esc(t.key)}${DEFAULT_FORMS.some(d => d.key === t.key) ? ' · automático' : ' · manual'})</small></label></div>`).join('')}
    <div class='row' style='margin-top:12px'><button id='fSave'>Guardar habilitados</button><button class='sec' id='fAuto'>⚙️ Autogenerar formas faltantes</button></div>
    <h4>Crear una forma nueva</h4><div class='row'><input id='fKey' placeholder='clave (ej. third)' style='max-width:200px'><input id='fLabel' placeholder='Nombre (ej. Tercera persona)' style='max-width:240px'><button id='fAdd' class='ok'>Añadir</button></div><div class='msg' id='fMsg'></div>`;
  $('#fSave').onclick = async () => { const f = c.forms.map(t => ({...t, enabled: !!b.querySelector(`[data-t='${t.key}']`).checked})); try { await saveCfg({forms: f}); toast('Formas actualizadas'); render(); } catch (e) { toast('No se pudo guardar'); } };
  $('#fAdd').onclick = async () => {
    const key = slug($('#fKey').value).replace(/-/g, '_'), label = $('#fLabel').value.trim();
    if (!key || !label || c.forms.some(t => t.key === key)) { $('#fMsg').className = 'msg e'; $('#fMsg').textContent = 'Clave y nombre únicos obligatorios.'; return; }
    try { await saveCfg({forms: [...c.forms, {key, label, enabled: true}]}); toast('Forma creada'); render(); } catch (e) { toast('No se pudo guardar'); }
  };
  $('#fAuto').onclick = async () => {
    const on = c.forms.filter(t => t.enabled); let n = 0;
    try {
      for (const w of AD.words) {
        const f = {...(w.forms || {})}; let ch = false;
        on.forEach(t => { if (!(f[t.key] && f[t.key].es) || !(f[t.key] && f[t.key].en)) { const e = esForm(w.es, t.key), en = enForm(w.en, t.key); if (e || en) { f[t.key] = {es: (f[t.key] && f[t.key].es) || e || '', en: (f[t.key] && f[t.key].en) || en || '', auto: true}; ch = true; } } });
        if (ch) { await upd('words', w.id, {forms: f}); n++; }
      }
      toast(`Formas generadas en ${n} palabras`); await adLoad();
    } catch (e) { toast('Error: ' + (e.code || e.message)); }
  };
}

// Tiempos verbales desbloqueados para los jugadores (fichas, conjugador y juegos de gramática).
function tabGrammar(b) {
  const on = state.cfg.enabledTenses;
  b.innerHTML = `<h3>Gramática: tiempos habilitados</h3><p class='mut'>Los tiempos desmarcados aparecen bloqueados (🔒) en las fichas y no salen en los juegos de gramática.</p>
    ${['Presente', 'Pasado', 'Futuro', 'Verbo to be'].map(g => `<div class='gh2'>${g}</div>` + TENSES.filter(t => t.group === g).map(t => `<div class='row' style='margin:6px 0'><label><input type='checkbox' style='width:auto' data-g='${t.id}' ${on.includes(t.id) ? 'checked' : ''}> <b>${esc(t.name)}</b> <small class='mut'>${esc(t.formula.aff)}</small></label></div>`).join('')).join('')}
    <div class='row' style='margin-top:12px'><button id='gSave'>Guardar</button><button class='sec' id='gAll'>Habilitar todos</button><button class='sec' id='gBasic'>Solo básicos</button></div>`;
  const ids = () => [...b.querySelectorAll('[data-g]')].filter(x => x.checked).map(x => x.dataset.g);
  $('#gSave').onclick = async () => { try { await saveCfg({enabledTenses: ids()}); toast('Tiempos guardados'); } catch (e) { toast('No se pudo guardar'); } };
  $('#gAll').onclick = async () => { try { await saveCfg({enabledTenses: TENSES.map(t => t.id)}); render(); } catch (e) { toast('No se pudo guardar'); } };
  $('#gBasic').onclick = async () => { try { await saveCfg({enabledTenses: [...DEFAULT_ENABLED]}); render(); } catch (e) { toast('No se pudo guardar'); } };
}

function tabTable(b) {
  const data = rows();
  const head = AD.tab === 'w' ? `<div class='row' style='margin-bottom:10px'><button class='sec' id='wImport'>⬆️ Importar verbos base a la base de datos (${SEED.length})</button><span class='mut'>Permite editar y corregir también los verbos iniciales.</span></div>` : '';
  if (!data.length) { b.innerHTML = head + '<p>Sin datos.</p>'; return bindImport(); }
  const cols = Object.keys(data[0]).filter(k => k !== 'id');
  const acts = r => AD.tab === 'u' ? `<button class='sec' data-a='reset' data-id='${esc(r.id)}'>Reiniciar pts</button> <button class='bad' data-a='delu' data-id='${esc(r.id)}'>🗑</button>`
    : AD.tab === 'w' ? `<button class='sec' data-a='edit' data-id='${esc(r.id)}'>✏️</button> <button class='bad' data-a='delw' data-id='${esc(r.id)}'>🗑</button>`
    : `<button class='sec' data-a='fix' data-id='${esc(r.id)}'>Corregir</button> ${r.Estado === 'Abierto' ? `<button class='ok' data-a='resolve' data-id='${esc(r.id)}'>✔</button>` : ''} <button class='bad' data-a='delr' data-id='${esc(r.id)}'>🗑</button>`;
  b.innerHTML = head + `<p class='mut'>${data.length} registros</p><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}<th>Acciones</th></tr></thead><tbody>${data.map(r => `<tr>${cols.map(c => `<td>${c === 'Otro dispositivo' && r[c] === 'Sí' ? "<span class='badge'>Sí</span>" : esc(r[c])}</td>`).join('')}<td>${acts(r)}</td></tr>`).join('')}</tbody></table>`;
  bindImport();
}

function bindImport() {
  const bt = $('#wImport'); if (!bt) return;
  bt.onclick = async () => {
    const have = new Set(AD.words.map(w => clean(w.en))), todo = SEED.filter(s => !have.has(clean(s.en)));
    if (!todo.length) { toast('Todo ya está importado'); return; }
    try {
      for (let i = 0; i < todo.length; i += 400) {
        const batch = fs.writeBatch(db);
        todo.slice(i, i + 400).forEach(s => {
          const d = {es: s.es, en: s.en, esN: clean(s.es), enN: clean(s.en), type: 'verb', forms: autoForms(s.es, s.en, state.cfg.forms), addedBy: 'Sistema', addedById: 'system', createdAt: fs.serverTimestamp()};
          if (s.area) d.area = s.area;
          batch.set(fs.doc(db, 'words', slug(clean(s.en))), d);
        });
        await batch.commit();
      }
      toast(`${todo.length} verbos importados`); await adLoad();
    } catch (e) { toast('Error: ' + (e.code || e.message)); }
  };
}

// Editor de palabra: español, inglés, carpeta y formas.
let editCtx = null;
function openEditor(word, reportId) {
  editCtx = {id: word.id || null, reportId: reportId || null, base: word};
  $('#edEs').value = word.es || ''; $('#edEn').value = word.en || ''; $('#edMsg').textContent = '';
  $('#edArea').innerHTML = areaOptions(word.area || '');
  $('#edForms').innerHTML = state.cfg.forms.map(t => { const f = (word.forms && word.forms[t.key]) || {}; return `<div style='margin:6px 0'><small class='mut'>${esc(t.label)}${t.enabled ? '' : ' (deshabilitada)'}</small><div class='row'><input data-fk='${esc(t.key)}' data-l='es' placeholder='Español' value='${esc(f.es || '')}' style='flex:1'><input data-fk='${esc(t.key)}' data-l='en' placeholder='Inglés' value='${esc(f.en || '')}' style='flex:1'></div></div>`; }).join('');
  openModal('mEdit');
}

async function saveEditor() {
  const es = $('#edEs').value.trim(), en = $('#edEn').value.trim(), area = $('#edArea').value;
  if (!es || !en) { $('#edMsg').className = 'msg e'; $('#edMsg').textContent = 'Español e inglés son obligatorios.'; return; }
  const forms = {};
  $('#edForms').querySelectorAll('input').forEach(i => { if (i.value.trim()) { (forms[i.dataset.fk] = forms[i.dataset.fk] || {})[i.dataset.l] = i.value.trim(); } });
  try {
    if (editCtx.id) await upd('words', editCtx.id, {es, en, esN: clean(es), enN: clean(en), forms, area: area || null});
    else {
      const d = {es, en, esN: clean(es), enN: clean(en), type: 'verb', forms, addedBy: editCtx.base.addedBy || 'Sistema', addedById: 'system', createdAt: fs.serverTimestamp()};
      if (area) d.area = area;
      await fs.setDoc(fs.doc(db, 'words', slug(clean(en))), d);
    }
    if (editCtx.reportId) await upd('reports', editCtx.reportId, {status: 'resolved'});
    closeModal('mEdit'); toast('Palabra guardada'); await adLoad();
  } catch (e) { $('#edMsg').className = 'msg e'; $('#edMsg').textContent = 'Error: ' + (e.code || e.message); }
}

async function onAction(e) {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const id = b.dataset.id, a = b.dataset.a;
  try {
    if (a === 'reset' && confirm('¿Reiniciar los puntos de este usuario?')) await upd('users', id, {points: 0});
    else if (a === 'delu' && confirm('¿Eliminar este usuario?')) { await del('users', id); try { await del('names', id); } catch (x) { /* opcional */ } }
    else if (a === 'delw' && confirm('¿Eliminar esta palabra?')) await del('words', id);
    else if (a === 'delr' && confirm('¿Eliminar este reporte?')) await del('reports', id);
    else if (a === 'resolve') await upd('reports', id, {status: 'resolved'});
    else if (a === 'edit') { openEditor(AD.words.find(x => x.id === id)); return; }
    else if (a === 'fix') {
      const r = AD.reports.find(x => x.id === id);
      const w = AD.words.find(x => x.id === r.wordId) || AD.words.find(x => clean(x.en) === clean(r.en)) || state.words.find(x => clean(x.en) === clean(r.en)) || {es: r.es, en: r.en};
      openEditor(w, id); return;
    } else return;
    await adLoad();
  } catch (err) { toast('Error: ' + (err.code || err.message)); }
}

function exportCsv() {
  const data = rows(); if (!data.length) return;
  const cols = Object.keys(data[0]).filter(k => k !== 'id');
  const csv = [cols.join(','), ...data.map(r => cols.map(c => '"' + String(r[c]).replace(/"/g, '""') + '"').join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], {type: 'text/csv'}));
  a.download = ({u: 'usuarios', w: 'palabras', r: 'errores'})[AD.tab] + '.csv';
  a.click();
}

export function initAdmin() {
  let clicks = [];
  $('#logo').onclick = () => {
    const now = Date.now(); clicks = clicks.filter(t => now - t < 3000); clicks.push(now);
    if (clicks.length >= 5) { clicks = []; $('#adMsg').textContent = ''; openModal('mAdmin'); }
  };
  $('#adGo').onclick = async () => {
    const m = $('#adMsg'); m.textContent = '';
    if (!FB) { m.textContent = 'Configura Firebase primero.'; return; }
    try {
      const cr = await signInWithEmailAndPassword(auth, $('#adEmail').value.trim(), $('#adPass').value);
      const a = await fs.getDoc(fs.doc(db, 'admins', cr.user.uid));
      if (!a.exists()) { await signOut(auth); m.textContent = 'Credenciales no válidas.'; return; }
      closeModal('mAdmin'); $('#adPass').value = ''; $('#admin').classList.add('on'); await adLoad();
    } catch (e) { m.textContent = 'Credenciales no válidas.'; }
  };
  $('#adOut').onclick = async () => { $('#admin').classList.remove('on'); try { await signOut(auth); } catch (e) { /* ya cerrada */ } };
  $('#adRefresh').onclick = adLoad;
  Object.entries(TABS).forEach(([K, k]) => $('#tab' + K).onclick = () => { AD.tab = k; render(); });
  $('#adSearch').oninput = render;
  $('#adCsv').onclick = exportCsv;
  $('#adBody').onclick = onAction;
  $('#edSave').onclick = saveEditor;
}
