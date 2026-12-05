# Probar y publicar

## Probar en tu computador

Los módulos de JavaScript no cargan abriendo `index.html` con doble clic. Usa un servidor local desde la carpeta del proyecto:

```
python -m http.server 8000
```

Y abre `http://localhost:8000`.

## Publicar con GitHub Pages

1. En el repositorio: **Settings > Pages > Build and deployment > Source: GitHub Actions**.
2. Cada `push` a `main` ejecuta `.github/workflows/pages.yml` y publica el sitio. El estado se ve en la pestaña **Actions**.
3. La dirección queda como `https://<tu-usuario>.github.io/verbplay/`.
4. Añade ese dominio en Firebase (**Authentication > Settings > Authorized domains**), siguiendo `docs/FIREBASE.md`.

## Antes de compartir el enlace

- Comprueba que `js/config/firebase-config.js` tenga tus credenciales.
- Publica las reglas de `firestore.rules`.
- Entra al panel admin (5 clics en el logo) e importa los verbos base.
