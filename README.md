# VerbPlay

Practica verbos en inglés y español con juegos, diccionario y fichas de gramática. Sitio estático (HTML + JavaScript con módulos), sin build, listo para GitHub Pages. Usa Firebase (Authentication + Firestore) para jugadores, palabras agregadas, errores y el panel admin.

## Qué incluye

- **Entrada sin contraseña:** nombre y apellido. Los puntos se guardan por dispositivo y el admin ve el total.
- **10 juegos:** selección múltiple, palabra arriba, memoria (2×2 a 8×8), letra que falta, sopa de letras, conectar columnas, contra el reloj, y de gramática: Conjugador, Arma la oración y Auxiliares y to be.
- **Diccionario:** búsqueda por inicio de palabra (español o inglés), filtro A–Z y carpetas de verbos específicos (comida, diseño, cine, tecnología, música, deportes).
- **Gramática:** fichas de reglas (do/does, -s/-es, -ing, -ed, have/has, will y going to), 11 tiempos verbales y verbo to be, con fórmulas y tablas por sujeto (afirmativa, negativa, pregunta, forma completa y contraída).
- **Panel admin secreto** (5 clics rápidos en el logo): usuarios, palabras, errores reportados, áreas, formas, tiempos habilitados y ajustes.

## Estructura

```
index.html
firestore.rules
css/            base, games, grammar, admin
js/
  main.js       punto de entrada
  config/       firebase-config.js (tus credenciales)
  core/         state, utils, firebase, words, points
  data/         verbos, carpetas, formas e irregulares
  grammar/      conjugator, tenses (fórmulas), rules, contractions
  games/        un archivo por juego + index.js (registro)
  ui/           login, menu, dictionary, grammar-view, add-word, report
  admin/        gate, admin, store, editor, table, tabs/
docs/           FIREBASE.md, AGREGAR.md, PUBLICAR.md
.github/workflows/pages.yml
```

## Empezar

1. Probar en local: `python -m http.server 8000` y abrir `http://localhost:8000` (ver [docs/PUBLICAR.md](docs/PUBLICAR.md)).
2. Configurar Firebase: [docs/FIREBASE.md](docs/FIREBASE.md).
3. Publicar: Settings > Pages > Source: GitHub Actions.
4. Agregar verbos, tiempos, juegos o pestañas: [docs/AGREGAR.md](docs/AGREGAR.md).

Sin credenciales de Firebase la app funciona en modo local, sin panel admin real.
