export const $ = s => document.querySelector(s);
const ESC = {'&': '&amp;', '<': '&lt;', '>': '&gt;'};
ESC[String.fromCharCode(34)] = '&quot;'; ESC[String.fromCharCode(39)] = '&#39;';
export const esc = s => String(s ?? '').replace(new RegExp('[&<>' + String.fromCharCode(34, 39) + ']', 'g'), c => ESC[c]);
export const norm = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ');
export const slug = s => norm(s).replace(/[^a-z0-9 ]/g, '').replace(/ /g, '-');
export const clean = s => norm(s).replace(/^(to|el|la) /, '');
export const cap = w => w ? w[0].toUpperCase() + w.slice(1) : w;
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const rnd = a => a[Math.floor(Math.random() * a.length)];
export const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
export const fdate = ts => { try { const d = ts && ts.toDate ? ts.toDate() : (ts ? new Date(ts) : null); return d ? d.toLocaleString('es-VE') : '—'; } catch (e) { return '—'; } };
export function toast(m) { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', 2600); }
export const openModal = id => $('#' + id).classList.add('on');
export const closeModal = id => $('#' + id).classList.remove('on');
