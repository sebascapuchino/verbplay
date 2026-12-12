# Tema de lectura

VerbPlay trae dos temas, **claro** (predeterminado) y **oscuro**, y cinco tamaños de letra (15, 17, 19, 21 y 24 px). Los botones 🌙/☀️, **A−** y **A+** del encabezado los cambian y la elección se guarda en el dispositivo (`vp_theme` y `vp_fs` en `localStorage`).

- Los colores viven en variables al inicio de `css/theme.css`. Para cambiar la paleta basta editar ahí.
- `css/theme.css` se carga al final y sobrescribe los estilos anteriores; no hace falta tocar los otros archivos CSS.
- Contrastes de diseño: texto principal y atenuado ≥ 7:1, letra blanca sobre botones y cabeceras de color ≥ 5:1.
- `js/ui/theme.js` aplica el tema y conecta los botones. Un pequeño script en `index.html` lo aplica antes de pintar para evitar parpadeos.
- Los colores de las piezas de fórmula (sujeto, auxiliar, negación, verbo) siguen llevando su etiqueta escrita: el significado no depende solo del color.
