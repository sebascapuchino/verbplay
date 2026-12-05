import {esc, norm, clean, fdate, toast} from '../../core/utils.js';
import {state} from '../../core/state.js';
import {db, fs} from '../../core/firebase.js';
import {AD} from '../store.js';
import {tableHtml} from '../table.js';
import {openEditor} from '../editor.js';

// Errores reportados por los jugadores. «Corregir» abre el editor de la palabra y, al guardar, marca el reporte como resuelto.
export const filename = 'errores';
const ts = r => (r.createdAt && r.createdAt.seconds) || 0;
export const rows = q => AD.reports.filter(r => norm([r.es, r.en, r.note, r.by].join(' ')).includes(q)).sort((a, b) => ts(b) - ts(a)).map(r => ({
  id: r.id, Palabra: (r.es || r.en) ? `${r.es} = ${r.en}` : '(general)', Nota: r.note, 'Reportado por': r.by, Fecha: fdate(r.createdAt), Estado: r.status === 'open' ? 'Abierto' : 'Resuelto'
}));

export function render(body, q, refresh) {
  body.innerHTML = tableHtml(rows(q), r => `<button class='sec' data-a='fix' data-id='${esc(r.id)}'>Corregir</button> ${r.Estado === 'Abierto' ? `<button class='ok' data-a='ok' data-id='${esc(r.id)}'>✔</button>` : ''} <button class='bad' data-a='del' data-id='${esc(r.id)}'>🗑</button>`);
  body.onclick = async e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const id = b.dataset.id;
    try {
      if (b.dataset.a === 'fix') {
        const r = AD.reports.find(x => x.id === id);
        const w = AD.words.find(x => x.id === r.wordId) || AD.words.find(x => clean(x.en) === clean(r.en)) || state.words.find(x => clean(x.en) === clean(r.en)) || {es: r.es, en: r.en};
        openEditor(w, id, refresh); return;
      }
      if (b.dataset.a === 'ok') await fs.updateDoc(fs.doc(db, 'reports', id), {status: 'resolved'});
      else if (b.dataset.a === 'del' && confirm('¿Eliminar este reporte?')) await fs.deleteDoc(fs.doc(db, 'reports', id));
      else return;
      await refresh();
    } catch (err) { toast('Error: ' + (err.code || err.message)); }
  };
}
