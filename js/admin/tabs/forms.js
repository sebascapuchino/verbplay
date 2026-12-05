import {$, esc, slug, toast} from '../../core/utils.js';
import {state} from '../../core/state.js';
import {db, fs} from '../../core/firebase.js';
import {DEFAULT_FORMS} from '../../data/forms.js';
import {esForm, enForm} from '../../grammar/conjugator.js';
import {AD, saveCfg} from '../store.js';

// Formas verbales que se muestran en las tarjetas del diccionario (pasado, participio, gerundio y las que crees).
export function render(body, q, refresh) {
  const F = state.cfg.forms || [];
  body.innerHTML = `<h3>Formas verbales en el diccionario</h3><p class='mut'>Las habilitadas aparecen en cada tarjeta. Pasado, participio y gerundio se calculan solos; las que crees tú se rellenan a mano desde ✏️ en Palabras.</p>`
    + F.map(t => `<div class='row' style='margin:8px 0'><label><input type='checkbox' style='width:auto' data-k='${esc(t.key)}' ${t.enabled ? 'checked' : ''}> <b>${esc(t.label)}</b> <small class='mut'>(${esc(t.key)}${DEFAULT_FORMS.some(d => d.key === t.key) ? ' · automático' : ' · manual'})</small></label></div>`).join('')
    + `<div class='row' style='margin-top:12px'><button data-a='save'>Guardar habilitadas</button><button class='sec' data-a='auto'>⚙️ Autogenerar formas faltantes</button></div>`
    + `<h4>Crear una forma nueva</h4><div class='row'><input id='fKey' placeholder='clave (ej. third)' style='max-width:200px'><input id='fLabel' placeholder='Nombre' style='max-width:240px'><button class='ok' data-a='add'>Añadir</button></div><div class='msg' id='fMsg'></div>`;
  body.onclick = async e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    try {
      if (b.dataset.a === 'save') {
        await saveCfg({forms: F.map(t => ({...t, enabled: !!body.querySelector(`[data-k='${t.key}']`).checked}))}); toast('Formas actualizadas'); await refresh();
      } else if (b.dataset.a === 'add') {
        const key = slug($('#fKey').value).replace(/-/g, '_'), label = $('#fLabel').value.trim();
        if (!key || !label || F.some(t => t.key === key)) { $('#fMsg').className = 'msg e'; $('#fMsg').textContent = 'Clave y nombre únicos obligatorios.'; return; }
        await saveCfg({forms: [...F, {key, label, enabled: true}]}); toast('Forma creada'); await refresh();
      } else if (b.dataset.a === 'auto') {
        const on = F.filter(t => t.enabled); let n = 0;
        for (const w of AD.words) {
          const f = {...(w.forms || {})}; let ch = false;
          on.forEach(t => {
            const cur = f[t.key] || {};
            if (!cur.es || !cur.en) { const es = esForm(w.es, t.key), en = enForm(w.en, t.key); if (es || en) { f[t.key] = {es: cur.es || es || '', en: cur.en || en || '', auto: true}; ch = true; } }
          });
          if (ch) { await fs.updateDoc(fs.doc(db, 'words', w.id), {forms: f}); n++; }
        }
        toast(`Formas generadas en ${n} palabras`); await refresh();
      }
    } catch (err) { toast('Error: ' + (err.code || err.message)); }
  };
}
