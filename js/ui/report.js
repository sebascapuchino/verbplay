import {$, slug, clean, toast, openModal, closeModal} from '../core/utils.js';
import {state} from '../core/state.js';
import {FB, db, fs, ensureAuth} from '../core/firebase.js';

// Reporte discreto de errores. Llega al panel admin > Errores.
export function openReport(w) {
  if (w !== undefined) state.curW = w;
  const c = state.curW;
  $('#repWord').textContent = c ? `Palabra: ${c.es} = ${c.en}` : 'Error general (no hay una palabra seleccionada).';
  $('#repNote').value = ''; $('#repMsg').textContent = ''; openModal('mRep');
}

export function initReport() {
  $('#btnErr').onclick = () => openReport();
  $('#repSend').onclick = async () => {
    const note = $('#repNote').value.trim(), m = $('#repMsg'), c = state.curW, u = state.user;
    if (note.length < 3) { m.className = 'msg e'; m.textContent = 'Cuéntanos brevemente qué está mal.'; return; }
    const rep = {wordId: c ? (c.id || slug(clean(c.en))) : '', es: c ? c.es : '', en: c ? c.en : '', note, by: u ? u.name : 'anónimo', byId: u ? u.id : '', createdAt: FB ? fs.serverTimestamp() : Date.now(), status: 'open'};
    try {
      if (FB) { await ensureAuth(); await fs.addDoc(fs.collection(db, 'reports'), rep); }
      else { const l = JSON.parse(localStorage.vp_reports || '[]'); l.push(rep); localStorage.vp_reports = JSON.stringify(l); }
      closeModal('mRep'); toast('¡Gracias! El administrador lo revisará.');
    } catch (e) { console.error(e); m.className = 'msg e'; m.textContent = 'No se pudo enviar. Intenta de nuevo.'; }
  };
}
