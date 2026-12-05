import {$} from '../core/utils.js';

// Muestra una sola pantalla (las secciones con clase .screen del index.html).
export const screen = id => document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));

// Cualquier botón con data-close='idDelModal' cierra ese modal.
export const bindModalClose = () => document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => $('#' + b.dataset.close).classList.remove('on'); });
