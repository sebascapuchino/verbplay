import {esc} from '../core/utils.js';

// Tabla genérica del panel. rows: arreglo de objetos (la clave id no se muestra). actions: fila => HTML de botones.
export function tableHtml(rows, actions) {
  if (!rows.length) return '<p>Sin datos.</p>';
  const cols = Object.keys(rows[0]).filter(k => k !== 'id');
  return `<p class='mut'>${rows.length} registros</p><table><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}<th>Acciones</th></tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => `<td>${(c === 'Otro dispositivo' && r[c] === 'Sí') ? `<span class='badge'>Sí</span>` : esc(r[c])}</td>`).join('')}<td>${actions ? actions(r) : ''}</td></tr>`).join('')}</tbody></table>`;
}

// Convierte las filas a CSV (con BOM para que Excel respete los acentos).
export function csv(rows) {
  const Q = String.fromCharCode(34), NL = String.fromCharCode(10), cols = Object.keys(rows[0]).filter(k => k !== 'id');
  const cell = v => Q + String(v).split(Q).join(Q + Q) + Q;
  return String.fromCharCode(0xFEFF) + [cols.map(cell).join(','), ...rows.map(r => cols.map(c => cell(r[c])).join(','))].join(NL);
}
