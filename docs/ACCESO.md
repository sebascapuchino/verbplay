# Acceso: estudiantes y profesores

## Estudiantes
- Entran con nombre y apellido, o con su código.
- El código se crea al registrarse (quien ya tenía cuenta lo recibe en su próxima entrada). Formato: inicial + 2 dígitos + inicial + 2 dígitos, por ejemplo J47P29. Las iniciales son las del círculo de la cuenta.
- Ningún código se repite: se guarda como documento en la colección `codes`, y las reglas de Firestore solo dejan crear documentos que no existen.
- Con el código se abre el perfil en otro dispositivo sin escribir el nombre ni confirmar que eres tú.

## Profesores: /admin/
- La página está en `admin/index.html` (en la web, `/admin/`). Ya no se abre con toques en el logo.
- No hay registro: las cuentas las crea el administrador en Firebase > Authentication > Users > Add user.
- Para dar permiso, copia el UID de esa cuenta en `adminUids()` de `firestore.rules` y publica las reglas.
- El profesor puede cambiar su contraseña con el botón «🔑 Contraseña» del panel (pide la actual y una nueva de 8 caracteres o más).

## Tiempos evaluados
Presente simple, pasado simple, presente continuo, y to be en presente y pasado (hace falta para am/is/are y was/were). La lista está en `js/grammar/evaluated.js`; si se cambia, sube `TENSES_REV` para que todos adopten la nueva.
