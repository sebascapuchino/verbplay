# Configurar Firebase

1. Entra a https://console.firebase.google.com y crea un proyecto.
2. **Agregar app > Web (</>)** y copia el objeto `firebaseConfig` en `js/config/firebase-config.js`. Esas claves son públicas por diseño; la seguridad real está en `firestore.rules`.
3. **Authentication > Sign-in method:** activa **Anónimo** (los jugadores entran sin contraseña) y **Correo/contraseña** (solo para el admin).
4. **Authentication > Users > Add user:** crea tu correo y contraseña de admin y copia su UID.
5. **Firestore Database > Crear base de datos.** Crea la colección `admins` con un documento cuyo ID sea tu UID (con cualquier campo, por ejemplo `role: "admin"`).
6. **Firestore > Reglas:** pega el contenido de `firestore.rules` y publica.
7. **Authentication > Settings > Authorized domains:** añade `<usuario>.github.io`.
8. Abre la app, haz 5 clics rápidos en el logo, entra con tu correo y en **Palabras** pulsa **Importar verbos base** para subir los verbos iniciales a Firestore.

## Colecciones

| Colección | Contenido |
|---|---|
| `users` | Nombre, puntos, sesiones, última entrada, dispositivos |
| `names` | Nombres para el autocompletado del login |
| `words` | `es`, `en`, `type`, `area`, `forms`, autor y fecha |
| `reports` | Errores reportados por los jugadores |
| `config/settings` | Rondas, tiempo, carpetas, formas y tiempos habilitados |
| `admins` | Un documento por UID de administrador |
