import {esc, norm, fdate, toast} from '../../core/utils.js';
import {db, fs} from '../../core/firebase.js';
import {AD} from '../store.js';
import {tableHtml} from '../table.js';

// Usuarios: nombre, registro, puntos, sesiones, última entrada, dispositivos y palabras agregadas.
export const filename = 'usuarios';
export const rows = q => AD.users.filter(u => norm(u.name).includes(q)).sort((a, b) => (b.points || 0) - (a.points || 0)).map(u => ({
  id: u.id, Nombre: u.name, Registro: fdate(u.createdAt), Puntos: u.points || 0, Sesiones: u.sessions || 0, 'Última entrada': fdate(u.lastSeen),
  Dispositivos: (u.devices || []).length, 'Otro dispositivo': u.multiDevice ? 'Sí' : 'No', 'Palabras agregadas': AD.words.filter(w => w.addedById === u.id).length
}));

// Al eliminar un usuario también se borran su nombre, sus estadísticas y su código de acceso.
async function removeUser(id) {
  const u = AD.users.find(x => x.id === id);
  await fs.deleteDoc(fs.doc(db, 'users', id));
  const extra = [fs.doc(db, 'names', id), fs.doc(db, 'progress', id)];
  if (u && u.code) extra.push(fs.doc(db, 'codes', u.code));
  for (const ref of extra) { try { await fs.deleteDoc(ref); } catch (err) { console.warn(err); } }
}

export function render(body, q, refresh) {
  body.innerHTML = tableHtml(rows(q), r => `<button class='sec' data-a='reset' data-id='${esc(r.id)}'>Reiniciar pts</button> <button class='bad' data-a='del' data-id='${esc(r.id)}'>🗑</button>`);
  body.onclick = async e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    try {
      if (b.dataset.a === 'reset' && confirm('¿Reiniciar los puntos de este usuario?')) await fs.updateDoc(fs.doc(db, 'users', b.dataset.id), {points: 0});
      else if (b.dataset.a === 'del' && confirm('¿Eliminar este usuario con sus estadísticas?')) await removeUser(b.dataset.id);
      else return;
      await refresh();
    } catch (err) { toast('Error: ' + (err.code || err.message)); }
  };
}
