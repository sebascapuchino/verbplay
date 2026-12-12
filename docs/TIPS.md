# Tips (tarjetas de deslizar)

La pantalla **💡 Tips** muestra un mazo de tarjetas. Se arrastran (o se usan los botones ✓ ✗ y las flechas del teclado):

- **Derecha:** lo entiendo.
- **Izquierda:** no lo entiendo.

Al terminar el mazo, cada tip marcado como difícil se repasa con una explicación, más ejemplos, ejercicios con corrección inmediata y enlaces para buscar más ejemplos en Google o YouTube.

## Puntos débiles

El progreso se guarda en el dispositivo (`localStorage`, por jugador) en `js/core/progress.js`. Cada tip suma debilidad si lo marcas como «no entiendo» (+2) o fallas un ejercicio (+1), y la baja cada acierto. Si el total es mayor que 0, el tip aparece en **Tus puntos débiles** y el botón **Reforzar** arma un mazo solo con ellos.

## Agregar un tip

Añade un objeto al arreglo `TIPS` de `js/data/tips.js`:

```
{id: 'mi-tip', topic: 'Tema', title: 'Título', tip: 'La regla en una frase.',
 formula: 'S + do/does + not + V',
 ex: [['Ejemplo en inglés.', 'Traducción.']],
 why: 'Explicación larga del repaso.',
 more: [['Otro ejemplo.', 'Traducción.']],
 quiz: [['Frase con ___.', 'opción A|opción B|opción C', 1]],
 q: 'búsqueda sugerida para internet'}
```

- Si la `formula` usa ` + ` entre piezas, se dibuja en ladrillos de color. Si usa `·` o `→`, se muestra como texto.
- En `quiz`, el último número es la posición (desde 0) de la opción correcta.
- El `topic` agrupa los tips para el resumen de debilidades.
