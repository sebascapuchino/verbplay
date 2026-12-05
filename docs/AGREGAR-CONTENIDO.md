# Agregar o corregir contenido

Cada tipo de contenido vive en un solo lugar.

## Verbos nuevos

Edita `js/data/words-general.js` (verbos generales) o `js/data/words-areas.js` (carpetas específicas). Cada par se escribe como `español|inglés` y los pares se separan con `;`. No repitas el verbo en inglés: el duplicado se descarta al cargar.

Los jugadores también pueden agregar verbos desde la app, y el admin puede corregirlos desde el panel (pestaña Palabras o Errores).

## Carpeta específica nueva

1. Agrégala en `js/data/areas.js` con `key`, `label` y `emoji`, o créala desde el panel admin > Áreas.
2. Si la agregas en código, añade sus verbos en `js/data/words-areas.js` bajo la misma `key`.

## Verbo irregular

Agrega el verbo en `js/data/irregulars.js` con su pasado y participio. El conjugador, las fichas y los juegos lo usan automáticamente. Para corregir una regla general (+s/es/ies, -ing, -ed) edita `js/grammar/conjugator.js`.

## Tiempo verbal nuevo

1. En `js/grammar/tenses.js` agrega su constructor en `BUILD` (o `BE`) y su ficha en `TENSES` con `id`, `group`, `name`, `use`, `signals` y `formula`.
2. El admin lo habilita desde el panel > Gramática. Para que venga activo por defecto, añade su `id` a `DEFAULT_ENABLED`.

## Ficha de reglas

Agrega un objeto a `RULES` en `js/grammar/rules.js` con `title`, `formula`, `points` y `ex`.

## Juego nuevo

1. Crea `js/games/<clave>.js` y exporta una función `run()`. Usa `engine.js` para `G()`, `info()`, `progress()` y `endGame()`.
2. Regístralo en `js/games/registry.js` (en `MODES` y en `LOADERS`).
3. Los juegos de gramática pueden usar `pickRound()` de `js/games/g-round.js` para generar oraciones.
