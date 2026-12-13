# Configurar Firebase

Sin Firebase la app funciona en **modo local** (verbos base, puntos en el dispositivo, sin panel admin real). Para guardar usuarios, palabras agregadas y errores, configura Firebase así:

1. Entra a [console.firebase.google.com](https://console.firebase.google.com), crea un proyecto y añade una app **Web** (icono `</>`).
2. Copia el `firebaseConfig` en `js/config/firebase-config.js` (reemplaza los valores `TU_...`). Estas claves son públicas por diseño; la seguridad está en las reglas.
3. **Authentication > Sign-in method:** activa **Anónimo** (los jugadores entran sin contraseña, sin enterarse) y **Correo/contraseña** (solo para el admin).
4. **Firestore Database > Crear base de datos** (ID `(default)`).
5. **Authentication > Users > Add user:** crea tu correo y contraseña de admin y copia su **UID**. Ponlo en la lista `adminUids()` de `firestore.rules` (ya incluye el del proyecto actual). Así el admin entra solo con correo y contraseña, sin crear ningún documento.
6. **Firestore > Reglas:** pega el contenido de `firestore.rules` y publica. Hay que volver a pegarlas cada vez que cambies la lista de UIDs.
7. **Authentication > Settings > Authorized domains:** añade el dominio donde publiques (por ejemplo `sebascapuchino.github.io`).
8. Abre la app, haz **5 clics rápidos en el logo**, entra con tu correo y contraseña y, en la pestaña **Palabras**, pulsa **Importar verbos base**.

Si entras pero no tienes permiso, el mensaje te muestra tu UID para que lo agregues a `adminUids()`.

## Colecciones

| Colección | Contenido |
|---|---|
| `users` | Un documento por jugador (id = nombre normalizado): puntos, sesiones, dispositivos |
| `names` | Nombres para el autocompletado del inicio |
| `words` | Palabras: `es`, `en`, `type`, `area`, `forms`, autor y fecha |
| `reports` | Errores reportados por los jugadores |
| `config/settings` | Ajustes: preguntas por partida, tiempo, formas, carpetas y tiempos habilitados |
| `admins` | Opcional: documentos con el UID de profesores adicionales (alternativa a la lista de `firestore.rules`) |
