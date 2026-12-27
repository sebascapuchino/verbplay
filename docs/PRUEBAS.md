# Pruebas automáticas

Verifican las formas verbales (inglés y español), las oraciones que arma la app, las fórmulas y el banco de 72 frases.

## Cómo ejecutarlas
- **En el navegador:** abre `/tests/` en la web publicada (o `tests/index.html` con un servidor local). Muestra una línea por prueba y, si algo falla, qué se esperaba y qué salió.
- **Con Node 18 o superior:** `npm test`.

## Cuándo correrlas
Después de tocar `js/grammar/conjugator.js`, `js/data/irregulars.js`, `js/grammar/tenses.js` o `js/data/sentences.js`.

## Cómo agregar una
- Un verbo con sus cuatro formas: añádelo a la tabla `EN` en `tests/cases.js` ([3.ª persona, -ing, pasado, participio]).
- Una forma en español: añade `[infinitivo, 'past' | 'participle' | 'gerund', forma]` a `ES`.
- Un verbo irregular nuevo: agrégalo al final de `js/data/irregulars.js` y su prueba a `EN`.
