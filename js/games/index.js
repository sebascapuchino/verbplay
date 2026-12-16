// Registro de juegos. Para añadir uno nuevo: crea js/games/<nombre>.js con «export function run()» y agrégalo aquí.
export const GAME_GROUPS = ['Vocabulario', 'Gramática', 'Rutas'];
export const GAMES = [
  {k: 'multi', group: 'Vocabulario', e: '🎯', t: 'Selección múltiple', d: 'Elige la correcta entre 3 opciones', load: () => import('./multi.js')},
  {k: 'type', group: 'Vocabulario', e: '⌨️', t: 'Palabra arriba', d: 'Mira la palabra y escribe su traducción', load: () => import('./type.js')},
  {k: 'memory', group: 'Vocabulario', e: '🧠', t: 'Memoria', d: 'Parejas español-inglés de 2×2 a 8×8', load: () => import('./memory.js')},
  {k: 'missing', group: 'Vocabulario', e: '🔡', t: 'Letra que falta', d: 'Elige la letra correcta entre 5 opciones', load: () => import('./missing.js')},
  {k: 'search', group: 'Vocabulario', e: '🔍', t: 'Sopa de letras', d: 'Encuentra 5 palabras lo más rápido posible', load: () => import('./search.js')},
  {k: 'connect', group: 'Vocabulario', e: '🔗', t: 'Conectar columnas', d: 'Une la columna A con la B: 2, 4, 6 y 8 pares', load: () => import('./connect.js')},
  {k: 'rush', group: 'Vocabulario', e: '⏱️', t: 'Contra el reloj', d: 'Sale una letra: escribe 3 verbos con ella', load: () => import('./rush.js')},
  {k: 'conjugate', group: 'Gramática', e: '🔧', t: 'Conjugador', d: 'Escribe la oración según el tiempo y el sujeto', load: () => import('./conjugate.js')},
  {k: 'formula', group: 'Gramática', e: '🧩', t: 'Arma la oración', d: 'Ordena las palabras siguiendo la fórmula', load: () => import('./formula.js')},
  {k: 'frases', group: 'Gramática', e: '🧱', t: 'Frases para memorizar', d: '72 oraciones de la vida diaria: elige cantidad y tiempo, arma cada una y se revisa sola', load: () => import('./frases.js')},
  {k: 'formulas', group: 'Gramática', e: '📐', t: 'Fórmula del tiempo', d: 'Arma la fórmula (S + auxiliar + verbo) de cada tiempo', load: () => import('./formulas.js')},
  {k: 'reto', group: 'Gramática', e: '🏆', t: 'Reto de 20 segundos', d: 'Estilo concurso: 4 opciones, 20 s y explicación en cada respuesta', load: () => import('./reto.js')},
  {k: 'aux', group: 'Gramática', e: '🔀', t: 'Auxiliares y to be', d: 'Do, does, did, am, is, are, was, were, will...', load: () => import('./aux.js')},
  {k: 'spot', group: 'Gramática', e: '✅', t: '¿Cuál es correcta?', d: 'Elige la oración bien escrita entre 3', load: () => import('./spot.js')},
  {k: 'routes', group: 'Rutas', e: '🗺️', t: 'Rutas de un día', d: 'Sigue un día narrado y completa cada escena', load: () => import('./route.js')}
];
export const gameById = k => GAMES.find(g => g.k === k);
