// Lista de juegos. Para agregar uno: crea js/games/<clave>.js con una función run() y regístralo aquí.
export const GROUPS = [
  {id: 'vocab', label: 'Vocabulario'},
  {id: 'grammar', label: 'Gramática y fórmulas'}
];

export const MODES = [
  {k: 'multi', g: 'vocab', e: '🎯', t: 'Selección múltiple', d: 'Elige la correcta entre 3 opciones'},
  {k: 'type', g: 'vocab', e: '⌨️', t: 'Palabra arriba', d: 'Mira la palabra y escribe su traducción'},
  {k: 'memory', g: 'vocab', e: '🧠', t: 'Memoria', d: 'Parejas español-inglés de 2×2 a 8×8'},
  {k: 'missing', g: 'vocab', e: '🔡', t: 'Letra que falta', d: 'Elige la letra correcta entre 5 opciones'},
  {k: 'search', g: 'vocab', e: '🔍', t: 'Sopa de letras', d: 'Encuentra 5 palabras lo más rápido posible'},
  {k: 'connect', g: 'vocab', e: '🔗', t: 'Conectar columnas', d: 'Une la columna A con la B: 2, 4, 6 y 8 pares'},
  {k: 'rush', g: 'vocab', e: '⏱️', t: 'Contra el reloj', d: 'Sale una letra: escribe 3 verbos con ella'},
  {k: 'conjugate', g: 'grammar', e: '🔧', t: 'Conjugador', d: 'Escribe la forma correcta usando la fórmula del tiempo'},
  {k: 'aux', g: 'grammar', e: '🔀', t: 'Auxiliares y to be', d: 'Do, does, did, am, is, are, was, were, have, will...'},
  {k: 'build', g: 'grammar', e: '🧩', t: 'Arma la oración', d: 'Ordena las palabras siguiendo la fórmula'},
  {k: 'spot', g: 'grammar', e: '🔎', t: '¿Cuál es correcta?', d: 'Detecta la oración sin errores de concordancia'}
];

// Carga bajo demanda: cada juego es un módulo independiente.
export const LOADERS = {
  multi: () => import('./multi.js'),
  type: () => import('./type.js'),
  memory: () => import('./memory.js'),
  missing: () => import('./missing.js'),
  search: () => import('./search.js'),
  connect: () => import('./connect.js'),
  rush: () => import('./rush.js'),
  conjugate: () => import('./conjugate.js'),
  aux: () => import('./aux.js'),
  build: () => import('./build.js'),
  spot: () => import('./spot.js')
};
