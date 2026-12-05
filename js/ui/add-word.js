import {$, esc, clean, slug, toast, openModal, closeModal} from '../core/utils.js';
import {state} from '../core/state.js';
import {FB, db, fs, ensureAuth} from '../core/firebase.js';
import {loadWords, areaOptions} from '../core/words.js';
import {autoForms} from '../grammar/conjugator.js';

// Sugiere palabras parecidas y bloquea duplicados (por español o por inglés, sin tildes ni mayúsculas).
function check() {
  const es = clean($('#addEs').value), en = clean($('#addEn').value), W = state.words;
  const sug = W.filter(w => (es.length >= 2 && clean(w.es).startsWith(es)) || (en.length >= 2 && clean(w.en).startsWith(en))).slice(0, 6);
  const dup = W.find(w => (es && clean(w.es) === es) || (en && clean(w.en) === en));
  const box = $('#addSug'); box.style.display = sug.length ? 'block' : 'none';
  box.innerHTML = 'Ya existen: ' + sug.map(w => `${esc(w.es)} = ${esc(w.en)}`).join(' · ');
  const m = $('#addMsg'); m.className = 'msg ' + (dup ? 'e' : ''); m.textContent = dup ? `Ya existe: ${dup.es} = ${dup.en}` : '';
  $('#addSave').disabled = !!dup;
  return !dup;
}

export function initAddWord() {
  $('#btnAdd').onclick = () => {
    $('#addEs').value = ''; $('#addEn').value = ''; $('#addArea').innerHTML = areaOptions('');
    $('#addMsg').textContent = ''; $('#addSug').style.display = 'none'; $('#addSave').disabled = false; openModal('mAdd');
  };
  $('#addEs').oninput = $('#addEn').oninput = check;
  $('#addSave').onclick = async () => {
    const es = $('#addEs').value.trim(), en = $('#addEn').value.trim(), area = $('#addArea').value, m = $('#addMsg');
    if (!es || !en) { m.className = 'msg e'; m.textContent = 'Completa ambos campos.'; return; }
    if (!check()) return;
    try {
      const data = {es, en, esN: clean(es), enN: clean(en), type: 'verb', forms: autoForms(es, en, state.cfg.forms), addedBy: state.user.name, addedById: state.user.id};
      if (area) data.area = area;
      if (FB) { await ensureAuth(); await fs.setDoc(fs.doc(db, 'words', slug(clean(en))), {...data, createdAt: fs.serverTimestamp()}); }
      else { const ex = JSON.parse(localStorage.vp_extra || '[]'); ex.push(data); localStorage.vp_extra = JSON.stringify(ex); }
      await loadWords(); closeModal('mAdd'); toast('¡Palabra agregada! 🎉');
    } catch (e) { console.error(e); m.className = 'msg e'; m.textContent = 'No se pudo guardar (¿ya existe o no hay conexión?).'; }
  };
}
