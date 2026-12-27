import {esc, norm, clean, slug, fdate, toast} from '../../core/utils.js';
import {state} from '../../core/state.js';
import {db, fs} from '../../core/firebase.js';
import {areaLabel} from '../../core/words.js';
import {autoForms} from '../../grammar/conjugator.js';
import {SEED} from '../../data/seed.js';
import {AD} from '../store.js';
import {tableHtml} from '../table.js';
import {openEditor} from '../editor.js';

// Palabras guardadas en Firestore: aprobar las nuevas, editar, borrar e importar los verbos base.
export const filename = 'palabras';
const ts = w => (w.createdAt && w.createdAt.seconds) || 0;
const pending = w => w.status === 'pending';
export const rows = q => AD.words.filter(w => norm([w.es, w.en, w.addedBy, w.area].join(' ')).includes(q))
  .sort((a, b) => (pending(b) - pending(a)) || (ts(b) - ts(a)))
  .map(w => ({id: w.id, Estado: pending(w) ? 'Pendiente' : 'Aprobada', 'Español': w.es, 'Inglés': w.en, 'Área': w.area ? areaLabel(w.area) : 'General', 'Agregada por': w.addedBy || '', Fecha: fdate(w.createdAt)}));

async function importSeed() {
  const have = new Set(AD.words.map(w => clean(w.en))), todo = SEED.filter(s => !have.has(clean(s.en)));
  if (!todo.length) { toast('Todo ya está importado'); return; }
  for (let i = 0; i < todo.length; i += 400) {
    const batch = fs.writeBatch(db);
    todo.slice(i, i + 400).forEach(s => {
      const d = {es: s.es, en: s.en, esN: clean(s.es), enN: clean(s.en), type: 'verb', forms: autoForms(s.es, s.en, state.cfg.forms), addedBy: 'Sistema', addedById: 'system', createdAt: fs.serverTimestamp()};
      if (s.area) d.area = s.area;
      batch.set(fs.doc(db, 'words', slug(clean(s.en))), d);
    });
    await batch.commit();
  }
  toast(`${todo.length} verbos importados`);
}

export function render(body, q, refresh) {
  const n = AD.words.filter(pending).length;
  const head = `<div class='row' style='margin-bottom:10px'><button class='sec' data-a='import'>⬆️ Importar verbos base (${SEED.length})</button><span class='mut'>Sube los verbos iniciales a Firestore para poder editarlos y corregirlos.</span></div>`
    + (n ? `<p class='msg e'>Hay ${n} palabra${n === 1 ? '' : 's'} pendiente${n === 1 ? '' : 's'} de aprobar. No aparecen en los juegos hasta que las apruebes.</p>` : '');
  body.innerHTML = head + tableHtml(rows(q), r => (r.Estado === 'Pendiente' ? `<button class='ok' data-a='ok' data-id='${esc(r.id)}'>✔ Aprobar</button> ` : '') + `<button class='sec' data-a='edit' data-id='${esc(r.id)}'>✏️</button> <button class='bad' data-a='del' data-id='${esc(r.id)}'>🗑</button>`);
  body.onclick = async e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    try {
      if (b.dataset.a === 'edit') { openEditor(AD.words.find(w => w.id === b.dataset.id), null, refresh); return; }
      if (b.dataset.a === 'ok') { await fs.updateDoc(fs.doc(db, 'words', b.dataset.id), {status: 'approved'}); toast('Palabra aprobada'); }
      else if (b.dataset.a === 'del' && confirm('¿Eliminar esta palabra?')) await fs.deleteDoc(fs.doc(db, 'words', b.dataset.id));
      else if (b.dataset.a === 'import') await importSeed();
      else return;
      await refresh();
    } catch (err) { toast('Error: ' + (err.code || err.message)); }
  };
}
