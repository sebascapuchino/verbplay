# Cómo agregar cosas

Cada tipo de contenido vive en un solo lugar. Casi todo se corrige editando un archivo, o desde el panel admin sin tocar código.

## Verbos

- **General:** agrega pares `español|inglés;` en `js/data/words-general.js`. Si el inglés ya existe, el duplicado se ignora.
- **Desde la app:** cualquier jugador puede usar «Agregar palabra» (se bloquean los duplicados). El admin las corrige en la pestaña **Palabras**.
- **Un verbo mal traducido:** el jugador pulsa ⚑; llega a **Errores** y el admin usa **Corregir**.

## Carpetas de verbos específicos (comida, diseño, cine...)

1. Agrega `{key, label, emoji}` en `js/data/areas.js`.
2. Agrega la misma clave con sus pares en `js/data/words-areas.js`.
3. O créala sin código en el panel admin, pestaña **Áreas**, y asigna la carpeta a cada palabra con ✏️.

## Formas verbales del diccionario (pasado, participio, gerundio...)

- Se habilitan en el panel admin, pestaña **Formas**. Las tres básicas se calculan solas con las reglas de `js/grammar/conjugator.js`.
- Los verbos irregulares se agregan en `js/data/irregulars.js` (pasado y participio en inglés; formas en español).

## Tiempos verbales y fichas de gramática

- **Un tiempo nuevo:** agrega su constructor en `BUILD` (o `BE`) y su ficha en `TENSES`, ambos en `js/grammar/tenses.js`. El admin lo habilita en la pestaña **Gramática**.
- **Una regla básica nueva** (do/does, -s/-es, etc.): agrega un objeto a `RULES` en `js/grammar/rules.js`.
- **Contracciones** (don't, I'm...): `js/grammar/contractions.js`.

## Juegos

1. Crea `js/games/<nombre>.js` con `export function run()`. Usa `engine.js` (`G`, `info`, `progress`, `endGame`) y `core/words.js` (`pool`, `uniq`).
2. Regístralo en `js/games/index.js` (id, grupo, emoji, título, descripción y `load`). El menú lo muestra solo.

## Pestañas del panel admin

1. Crea `js/admin/tabs/<nombre>.js` con `render(body, q, refresh)` (y `rows` + `filename` si debe exportar CSV).
2. Agrega su botón en `index.html` y regístrala en `TABS` y `BTN` de `js/admin/admin.js`.
