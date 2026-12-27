# Memoria de dominio (cajas de repaso)

Cada vez que un estudiante responde, la app anota si acertó o falló **ese elemento concreto**. Es la base del repaso espaciado.

## Dónde se guarda
En el dispositivo, en `localStorage` con la clave `vp_mastery_<id del estudiante>`. No se envía a Firebase: los profesores no lo ven y no viaja con el estudiante a otro dispositivo. Las estadísticas del panel (`progress`) siguen siendo contadores aparte.

## Qué se anota
- `w:<verbo en inglés>`: vocabulario (Palabra arriba, Selección múltiple, Letra que falta, Conexiones).
- `c:<verbo>`: conjugación de ese verbo (Conjugador, Arma la oración).
- `g:<tiempo>|<tipo>`: regla gramatical, por ejemplo `g:past_simple|neg` (Conjugador, Auxiliares, ¿Cuál es correcta?, Arma la oración, Reto de 20 segundos).

## Cajas
Cada elemento tiene `ok`, `bad`, `box`, `due` (cuándo toca repasarlo) y `last`. Un acierto sube una caja; un fallo vuelve a la caja 0. Días hasta el repaso por caja: 0, 1, 2, 4, 8, 16 y 32 (`GAPS` en `js/core/mastery.js`). Lo que nunca se practicó cuenta como pendiente.

## Botón «Siguiente»
En los juegos de preguntas, un acierto pasa solo a la siguiente; un fallo espera el botón «Siguiente» (o «Terminar» en la última) para poder leer la corrección. La lógica está en `afterAnswer()` de `js/games/engine.js`.
