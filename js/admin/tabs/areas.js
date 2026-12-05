import {$, esc, slug, toast} from '../../core/utils.js';
import {state} from '../../core/state.js';
import {DEFAULT_AREAS} from '../../data/areas.js';
import {AD, saveCfg} from '../store.js';

// Carpetas de verbos específicos (comida, diseño, cine...). Las nuevas aparecen en el diccionario y en «Practicar con».
export function render(body, q, refresh) {
  const A = state.cfg.areas || [];
  body.innerHTML = `<h3>Carpetas de verbos específicos</h3><p class='mut'>Asigna la carpeta de cada palabra desde ✏️ en la pestaña Palabras.</p>`
    + `<table><thead><tr><th>Carpeta</th><th>Clave</th><th>Verbos en la base</th><th></th></tr></thead><tbody>${A.map(a => `<tr><td>${esc(a.emoji || '🗂')} ${esc(a.label)}</td><td>${esc(a.key)}</td><td>${AD.words.filter(w => w.area === a.key).length}</td><td>${DEFAULT_AREAS.some(d => d.key === a.key) ? `<small class='mut'>Base</small>` : `<button class='bad' data-del='${esc(a.key)}'>🗑</button>`}</td></tr>`).join('')}</tbody></table>`
    + `<h4>Nueva carpeta</h4><div class='row'><input id='aEmoji' placeholder='😀' style='max-width:80px'><input id='aKey' placeholder='clave (ej. medicine)' style='max-width:200px'><input id='aLabel' placeholder='Nombre (ej. Medicina)' style='max-width:260px'><button class='ok' data-add='1'>Crear</button></div><div class='msg' id='aMsg'></div>`;
  body.onclick = async e => {
    try {
      const d = e.target.closest('[data-del]');
      if (d && confirm('¿Eliminar la carpeta? Las palabras no se borran.')) { await saveCfg({areas: A.filter(a => a.key !== d.dataset.del)}); await refresh(); return; }
      if (e.target.closest('[data-add]')) {
        const key = slug($('#aKey').value).replace(/-/g, '_'), label = $('#aLabel').value.trim();
        if (!key || !label || A.some(a => a.key === key)) { $('#aMsg').className = 'msg e'; $('#aMsg').textContent = 'Clave y nombre únicos obligatorios.'; return; }
        await saveCfg({areas: [...A, {key, label, emoji: $('#aEmoji').value.trim() || '🗂'}]}); toast('Carpeta creada'); await refresh();
      }
    } catch (err) { toast('Error: ' + (err.code || err.message)); }
  };
}
