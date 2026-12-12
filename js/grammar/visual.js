import {esc} from '../core/utils.js';

// Ayudas visuales para las fichas: fórmulas en «ladrillos» de color y oraciones con cada palabra coloreada según su función.
const AUXW = new Set(['am', 'is', 'are', 'was', 'were', 'do', 'does', 'did', 'have', 'has', 'had', 'will', 'be', 'been', 'going', 'to', 'can']);
const PRON = new Set(['i', 'you', 'he', 'she', 'it', 'we', 'they']);

// Separa una fórmula como 'S + do/does + not + V' en piezas (respeta los paréntesis).
export function parseFormula(f) {
  let s = String(f).trim();
  if (s.endsWith('?')) s = s.slice(0, -1).trim();
  const parts = []; let cur = '', depth = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (depth === 0 && s.slice(i, i + 3) === ' + ') { parts.push(cur); cur = ''; i += 2; continue; }
    cur += c;
  }
  parts.push(cur);
  return parts.map(p => p.trim()).filter(Boolean);
}

// Función de cada pieza de la fórmula: sujeto, auxiliar, not, verbo o complemento.
export function pieceRole(p) {
  const l = p.toLowerCase();
  if (l === 's') return 'subj';
  if (l.includes('not')) return 'neg';
  if (l.startsWith('v')) return 'verb';
  if (l.includes('complemento')) return 'comp';
  return 'aux';
}

// Fórmula como fila de ladrillos de color: [S] + [do/does] + [not] + [V].
export function bricks(f) {
  const html = parseFormula(f).map(p => {
    const i = p.indexOf('('), main = i > 0 ? p.slice(0, i).trim() : p, note = i > 0 ? p.slice(i) : '';
    return `<span class='brick ${pieceRole(p)}'>${esc(main)}${note ? `<small>${esc(note)}</small>` : ''}</span>`;
  }).join(`<span class='plus'>+</span>`);
  return `<span class='bricks'>${html}${String(f).trim().endsWith('?') ? `<span class='brick q'>?</span>` : ''}</span>`;
}

// Rol de cada palabra de una oración construida con make() (tokens + índice del auxiliar).
export function roles(tokens, auxIdx, isBe) {
  const last = tokens.length - 1;
  return tokens.map((w, i) => {
    const l = w.toLowerCase();
    if (l === 'not') return 'neg';
    if (!isBe && i === last) return 'verb';
    if (PRON.has(l) && i <= 1) return 'subj';
    if (i === auxIdx || AUXW.has(l)) return 'aux';
    return isBe ? 'comp' : 'verb';
  });
}

export function sentence(tokens, auxIdx, isBe, end) {
  const r = roles(tokens, auxIdx, isBe);
  return `<span class='sent'>${tokens.map((w, i) => `<span class='w ${r[i]}'>${esc(w)}</span>`).join(' ')}${esc(end || '')}</span>`;
}

// Colorea texto libre (ejemplos de reglas y tips): sujetos, auxiliares y not.
export function colorText(text) {
  return String(text).split(' ').map(w => {
    const l = w.toLowerCase().replace(/[^a-z']/g, '');
    const cls = (l === 'not' || l.endsWith(`n't`)) ? 'neg' : PRON.has(l) ? 'subj' : AUXW.has(l) ? 'aux' : '';
    return cls ? `<span class='w ${cls}'>${esc(w)}</span>` : esc(w);
  }).join(' ');
}

export const legend = () => `<div class='legend'><span class='w subj'>Sujeto</span><span class='w aux'>Auxiliar</span><span class='w neg'>not</span><span class='w verb'>Verbo</span><span class='w comp'>Complemento</span></div>`;
