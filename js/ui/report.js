import {$, slug, clean, toast, openModal, closeModal} from '../core/utils.js';
import {state} from '../core/state.js';
import {FB, db, fs, ensureAuth} from '../core/firebase.js';

// Reporte discreto de errores. Llega a la pestaña «Errores» del panel admin.
export function openReport() {
  const w = state.curW;
  $('#repWord').textContent = w ? `Palabra: ${w.es} = ${w.en}` : 'Error general (no hay una palabra seleccionada).';
  $('#repNote').value = ''; $('#repMsg').textContent = '';
  openModal('mRep');
}

async function send() {
  const note = $('#repNote').value.trim(), m = $('#repMsg'), w = state.curW;
  if (note.length < 3) { m.className = 'msg e'; m.textContent = 'Cuéntanos brevemente qué está mal.'; return; }
  const rep = {wordId: (w && w.id) || (w ? slug(clean(w.en)) : ''), es: w ? w.es : '', en: w ? w.en : '', note, by: state.user ? state.user.name : 'anónimo', byId: state.user ? state.user.id : '', createdAt: FB ? fs.serverTimestamp() : Date.now(), status: 'open'};
  try {
    if (FB) { await ensureAuth(); await fs.addDoc(fs.collection(db, 'reports'), rep); }
    else { const l = JSON.parse(localStorage.vp_reports || '[]'); l.push(rep); localStorage.vp_reports = JSON.stringify(l); }
    closeModal('mRep'); toast('¡Gracias! El administrador lo revisará.');
  } catch (e) { console.error(e); m.className = 'msg e'; m.textContent = 'No se pudo enviar. Intenta de nuevo.'; }
}

export function initReport() {
  $('#btnErr').onclick = openReport;
  $('#repSend').onclick = send;
}
