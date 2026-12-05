import {$, esc, clean, slug, toast, openModal, closeModal} from '../core/utils.js';
import {state} from '../core/state.js';
import {db, fs} from '../core/firebase.js';
import {areaOptions} from '../core/words.js';

// Editor de palabra (modal #mEdit): español, inglés, carpeta y formas verbales. Sirve para corregir errores reportados.
let ctx = null;

export function openEditor(word, reportId, done) {
  ctx = {id: word.id || null, reportId: reportId || null, done, base: word};
  $('#edEs').value = word.es || ''; $('#edEn').value = word.en || ''; $('#edMsg').textContent = '';
  $('#edArea').innerHTML = areaOptions(word.area || '');
  $('#edForms').innerHTML = (state.cfg.forms || []).map(t => {
    const f = (word.forms && word.forms[t.key]) || {};
    return `<div style='margin:6px 0'><small class='mut'>${esc(t.label)}${t.enabled ? '' : ' (deshabilitado)'}</small><div class='row'><input data-fk='${esc(t.key)}' data-l='es' placeholder='Español' value='${esc(f.es || '')}' style='flex:1'><input data-fk='${esc(t.key)}' data-l='en' placeholder='Inglés' value='${esc(f.en || '')}' style='flex:1'></div></div>`;
  }).join('');
  openModal('mEdit');
}

export function initEditor() {
  $('#edSave').onclick = async () => {
    const es = $('#edEs').value.trim(), en = $('#edEn').value.trim(), area = $('#edArea').value, m = $('#edMsg');
    if (!es || !en) { m.className = 'msg e'; m.textContent = 'Español e inglés son obligatorios.'; return; }
    const forms = {};
    $('#edForms').querySelectorAll('input').forEach(i => { if (i.value.trim()) { (forms[i.dataset.fk] = forms[i.dataset.fk] || {})[i.dataset.l] = i.value.trim(); } });
    try {
      if (ctx.id) await fs.updateDoc(fs.doc(db, 'words', ctx.id), {es, en, esN: clean(es), enN: clean(en), forms, area: area || null});
      else {
        const d = {es, en, esN: clean(es), enN: clean(en), type: 'verb', forms, addedBy: ctx.base.addedBy || 'Sistema', addedById: 'system', createdAt: fs.serverTimestamp()};
        if (area) d.area = area;
        await fs.setDoc(fs.doc(db, 'words', slug(clean(en))), d);
      }
      if (ctx.reportId) await fs.updateDoc(fs.doc(db, 'reports', ctx.reportId), {status: 'resolved'});
      closeModal('mEdit'); toast('Palabra guardada');
      if (ctx.done) await ctx.done();
    } catch (e) { m.className = 'msg e'; m.textContent = 'Error: ' + (e.code || e.message); }
  };
}
