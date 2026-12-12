# Rutas de un día

El juego **🗺️ Rutas de un día** (grupo Rutas del menú) cuenta el día de un personaje en escenas con hora y lugar. En cada escena completas, escribes u ordenas una frase; al responder ves la frase coloreada, la explicación y la fórmula en ladrillos. Al terminar ganas hasta 3 estrellas (90 %, 70 % y 40 % de aciertos).

Los fallos se registran contra el tip de la escena (`js/data/tips.js`), así que aparecen en **Tus puntos débiles** de la pantalla Tips.

## Agregar una ruta

Añade un objeto al arreglo `ROUTES` de `js/data/routes.js`:

```
{id: 'mi-ruta', emoji: '🌙', title: 'Título', hero: 'Personaje', about: 'Tiempo y tema.',
 scenes: [
  {time: '7:00', emoji: '🍳', place: 'Lugar', type: 'choose', text: 'She ___ breakfast.', opts: 'has|have|haves', a: 0,
   es: 'Traducción.', why: 'Explicación.', tip: 'have-has'}
 ]}
```

- `type: 'choose'`: `text` con `___`, `opts` separadas por `|` y `a` con la posición (desde 0) de la correcta.
- `type: 'type'`: `text` con `___` y la pista entre paréntesis al final, y `ans` con la respuesta (`'a|b'` si hay varias válidas).
- `type: 'build'`: `build` con la oración completa; el jugador ordena las palabras.
- `tip` debe ser el `id` de un tip existente.

Los estilos están en `css/routes.css` y el juego se carga solo la primera vez que se abre.
