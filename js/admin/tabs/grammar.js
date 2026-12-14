import {esc, toast} from '../../core/utils.js';
import {state} from '../../core/state.js';
import {TENSES} from '../../grammar/tenses.js';
import {EVALUATED, TENSES_REV} from '../../grammar/evaluated.js';
import {saveCfg} from '../store.js';

// Desbloqueo de tiempos verbales: solo los habilitados se pueden abrir en las fichas y usar en los juegos de gramática.
export function render(body, q, refresh) {
  const on = new Set(state.cfg.enabledTenses || []);
  body.innerHTML = `<h3>Tiempos verbales habilitados</h3><p class='mut'>Los bloqueados aparecen con 🔒 en las fichas. Los juegos de gramática usan solo los habilitados. Los evaluados son presente simple, pasado simple y presente continuo, más to be en presente y pasado.</p>`
    + [...new Set(TENSES.map(t => t.group))].map(g => `<div class='gh2'>${esc(g)}</div>` + TENSES.filter(t => t.group === g).map(t => `<div class='row' style='margin:6px 0'><label><input type='checkbox' style='width:auto' data-id='${t.id}' ${on.has(t.id) ? 'checked' : ''}> <b>${esc(t.name)}</b> <small class='mut'>${esc(t.formula.aff)}</small></label></div>`).join('')).join('')
    + `<div class='row' style='margin-top:12px'><button data-a='save'>Guardar</button><button class='sec' data-a='all'>Habilitar todos</button><button class='sec' data-a='basic'>Solo los evaluados</button></div>`;
  body.onclick = async e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    let ids;
    if (b.dataset.a === 'all') ids = TENSES.map(t => t.id);
    else if (b.dataset.a === 'basic') ids = [...EVALUATED];
    else ids = [...body.querySelectorAll('[data-id]')].filter(i => i.checked).map(i => i.dataset.id);
    try { await saveCfg({enabledTenses: ids, tensesRev: TENSES_REV}); toast('Tiempos actualizados'); await refresh(); }
    catch (err) { toast('Error: ' + (err.code || err.message)); }
  };
}
