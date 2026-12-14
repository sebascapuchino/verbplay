# Niveles de uso de los verbos

El nivel mide qué tan cotidiano es un verbo, no si es regular o irregular ni qué tan difícil es su gramática.

| Puntaje | Significado | Nivel |
|---|---|---|
| 5 | Se usa todos los días | Sencillo |
| 4 | Frecuente | Sencillo |
| 3 | Ocasional | Intermedio |
| 2 | Poco habitual | Complejo |
| 1 | Muy específico o raro | Complejo |

Un verbo sin puntaje propio recibe 3 si es general y 2 si pertenece a una carpeta específica (comida, diseño, cine...). La clasificación inicial está hecha a mano en `js/data/levels.js`; no se calculó con un corpus de frecuencias. Para corregir un verbo, llévalo a la lista del puntaje que le corresponde.

El selector **Nivel de uso** del menú y el de **Verbos** comparten la misma preferencia, que se guarda en el dispositivo. Todos los juegos que usan la lista de palabras (vocabulario y gramática) respetan ese filtro; las rutas narradas tienen sus propias escenas y no cambian.
