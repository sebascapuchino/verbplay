# Fase 13B: rendimiento privado

Este documento prepara el cambio; no modifica las reglas activas ni migra datos.

## Permisos propuestos

Dentro de `match /databases/{db}/documents`, reutilizar `signed()` e `isAdmin()`:

```firestore
match /studentAnalytics/{uid} {
  allow get, list: if isAdmin();
  allow create, update: if signed()
    && request.auth.uid == uid
    && request.auth.token.firebase.sign_in_provider == 'anonymous'
    && request.resource.data.keys().hasOnly(['stats', 'updatedAt'])
    && request.resource.data.stats is map
    && request.resource.data.updatedAt == request.time;
  allow delete: if isAdmin();
}
```

El cliente usa el UID autenticado, nunca el nombre, para elegir el documento de escritura. Un jugador no puede leer los documentos de rendimiento, incluido el suyo, ni escribir en el de otra sesión. El profesor conserva su acceso por correo y contraseña. Los contadores enviados por el cliente orientan la práctica; no son calificaciones verificadas.

## Activación y migración

1. Separar el registro por nombre del rendimiento privado. Para unir un perfil con varios UID anónimos de forma fiable, usar una vinculación aprobada por el profesor o un código de recuperación validado en el servidor; el nombre y la confirmación visual no demuestran identidad. Sin vinculación, no fusionar historiales.
2. Probar con dos jugadores anónimos y un profesor en el emulador: escritura propia permitida; escrituras ajenas, lecturas de rendimiento por jugadores y consulta global por jugadores denegadas; lectura y consulta por profesor permitidas. Verificar también que la entrada por nombre siga funcionando.
3. Antes de activar la recogida nueva, respaldar los `stats` existentes de `users` y retirar esos campos de los documentos accesibles a jugadores. Conservar el histórico en almacenamiento de lectura exclusiva del profesor, marcado como histórico sin identidad verificada. No atribuirlo a un UID por coincidencia de nombre.
4. En las reglas finales, quitar `stats` de los campos que un jugador puede modificar en `users` y prohibir su inclusión al crear perfiles. Verificar que ningún documento accesible por el flujo de bienvenida conserve estadísticas antes de dar el cambio por terminado.

No publicar este fragmento como si fuera el archivo completo de reglas. El historial de entradas, juegos y rachas queda fuera hasta completar la integración y las pruebas de permisos.
