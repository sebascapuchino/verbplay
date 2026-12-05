// Muestra una pantalla (sección con clase .screen) y oculta las demás.
export const screen = id => document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
