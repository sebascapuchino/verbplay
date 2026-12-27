# Privacidad del rendimiento (implementado)

Sustituye al borrador de la Fase 13B.

## Qué cambió
- Las estadísticas de práctica ya no están en `users/<id>`. Ahora están en `progress/<id>`, que solo leen los profesores. Los jugadores solo pueden sumar contadores.
- Las estadísticas antiguas se migran solas la primera vez que un profesor abre el panel en `/admin/` con las reglas nuevas publicadas: se copian a `progress` y se borran de `users`.
- La colección `names` ya no se puede listar desde la app; se quitó la lista de sugerencias al escribir el nombre.
- Los puntos de `users` solo pueden subir, y como máximo 1000 por escritura.
- Las palabras que agregan los estudiantes quedan `pending` y no aparecen en los juegos hasta que el profesor las aprueba (panel > Palabras > «✔ Aprobar»).
- Al eliminar un usuario desde el panel también se borran su `progress`, su nombre y su código de acceso.

## Orden para activarlo
1. Subir el código y esperar a que se publique la web.
2. Publicar `firestore.rules` en Firebase.
3. Abrir `/admin/` una vez para que se haga la migración de estadísticas antiguas.

## Límites que siguen existiendo
Los estudiantes entran sin contraseña (nombre o código), y no hay servidor propio. Por eso:
- Cualquiera que conozca el nombre exacto de un estudiante puede abrir su perfil, que muestra nombre, código y puntos.
- Un script podría escribir contadores falsos en `progress` de otra persona.
- Los códigos tienen unas 10 000 combinaciones por pareja de iniciales y no hay límite de intentos.
Cerrar esto del todo requiere Firebase App Check y/o Cloud Functions (plan Blaze), o cuentas con contraseña para los estudiantes.
