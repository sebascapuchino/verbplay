# Rastreo y análisis de debilidades

Cada jugador tiene un documento `users/<nombre>`. Desde la Fase 11 ese documento incluye un campo `stats` con **contadores** (no cada respuesta):

| Ruta dentro de `stats` | Qué cuenta |
|---|---|
| `g.<juego>` | `n` partidas, `ok` aciertos, `t` preguntas, `p` puntos |
| `t.<tiempo>` | `ok` y `t` por tiempo verbal (presente simple, pasado...) |
| `m.<modo>` | `ok` y `t` en afirmativas (`aff`), negativas (`neg`) y preguntas (`q`) |
| `c.<tiempo>_<modo>` | `ok` y `t` por combinación (por ejemplo, pasado simple en negativas) |
| `k.<tema>` | `ok` y `t` por tema de gramática (Tips, Rutas); incluye las tarjetas deslizadas |
| `s.<tema>` | `y` lo entiendo / `n` no lo entiendo (Tips) |
| `d.d<AAAAMMDD>` | `ok` y `t` por día, para la tendencia |

Los contadores se envían al terminar cada partida (y al cerrar la página). Los datos empiezan a acumularse desde que se publica esta versión.

## Cómo se calcula una debilidad

Para cada tema, tiempo, combinación o juego: `error suavizado = (fallos + 4 · error propio del alumno) / (intentos + 4)`. Se marca como punto débil solo con **4 o más intentos**, error suavizado ≥ 25 % y acierto menor a 80 %. Gravedad: ≥ 50 % alta, ≥ 35 % media, el resto leve. La **tendencia** compara el acierto de los últimos 7 días con los 7 anteriores (mínimo 5 respuestas en cada tramo; cambio de más de 8 puntos).

## En el panel

Pestaña **📊 Análisis**: vista de grupo (alumnos, temas y tiempos débiles del grupo, juegos más jugados, alumnos que necesitan apoyo o llevan 7 días sin practicar) y vista por alumno con recomendaciones. **Exportar CSV** descarga el resumen por alumno.
