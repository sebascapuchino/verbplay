# VerbPlay

App web para practicar verbos en inglés y español con juegos, diccionario, fichas de gramática y panel de administración. Es un sitio estático (HTML + CSS + JavaScript con módulos, sin build) y usa Firebase para guardar usuarios, palabras y reportes.

## Qué incluye

- **Registro simple:** el jugador solo escribe nombre y apellido. Si el nombre existe en otro dispositivo, se pide confirmación y queda marcado para el admin.
- **Juegos de vocabulario:** selección múltiple, palabra arriba, memoria (2×2 a 8×8), letra que falta, sopa de letras, conectar columnas y contra el reloj.
- **Juegos de gramática:** conjugador, auxiliares y to be (do/does/did, am/is/are, was/were, have/has, will), arma la oración y ¿cuál es correcta?
- **Fichas de gramática:** reglas básicas (do/does, +s/es/ies, -ing, -ed), 11 tiempos verbales con fórmula afirmativa, negativa y pregunta, y verbo to be en presente, pasado y futuro. Cada ficha tiene tabla de conjugación con cualquier verbo de la base de datos.
- **Diccionario:** búsqueda por inicio de palabra, filtro por letra y carpetas de verbos específicos (cocina, diseño, cine, tecnología, música, deportes).
- **Panel admin secreto:** 5 clics rápidos en el logo. Usuarios, palabras, errores reportados, carpetas, formas del diccionario y tiempos verbales habilitados.

## Estructura

```
verbplay/
├── index.html              Pantallas y modales
├── firestore.rules         Reglas de seguridad de Firestore
├── css/
│   ├── base.css            Tema, botones, tarjetas, diccionario
│   ├── games.css           Estilos de los juegos
│   ├── grammar.css         Fichas, fórmulas y tablas
│   └── admin.css           Panel admin
├── js/
│   ├── main.js             Arranque
│   ├── config/             firebase-config.js (tus credenciales)
│   ├── core/               utils, state, firebase, words, points
│   ├── data/               words-general, words-areas, areas, forms, irregulars, seed
│   ├── grammar/            conjugator (reglas), tenses (fórmulas), rules (fichas)
│   ├── games/              registry + un archivo por juego
│   ├── ui/                 login, menu, dictionary, grammar-view, add-word, report, nav
│   └── admin/              admin.js
└── docs/                   FIREBASE.md y AGREGAR-CONTENIDO.md
```

## Probar en local

Los módulos de JavaScript no cargan al abrir `index.html` con doble clic. Usa un servidor local:

```bash
python -m http.server 8000
```

Luego abre http://localhost:8000. Sin credenciales de Firebase la app funciona en modo local (sin panel admin real).

## Publicar en GitHub Pages

1. En el repositorio entra a **Settings > Pages**.
2. En **Build and deployment** elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
3. Guarda. En uno o dos minutos el sitio queda en `https://<usuario>.github.io/verbplay/`.
4. En Firebase, agrega ese dominio en **Authentication > Settings > Authorized domains**.

## Configurar Firebase

Sigue [docs/FIREBASE.md](docs/FIREBASE.md): activar autenticación anónima y de correo, crear el admin, pegar las reglas y las credenciales en `js/config/firebase-config.js`.

## Agregar o corregir contenido

Sigue [docs/AGREGAR-CONTENIDO.md](docs/AGREGAR-CONTENIDO.md): verbos, carpetas, irregulares, tiempos verbales, fichas de reglas y juegos nuevos.
