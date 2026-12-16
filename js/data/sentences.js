// Banco de oraciones para memorizar la estructura: 8 por tiempo y tipo (3 tiempos × 3 tipos = 72).
// Para añadir una, agrega [inglés, español] a su grupo. Sin contracciones. Los nombres propios van en NAMES para conservar la mayúscula.
export const NAMES = ['Maria', 'Carlos', 'Luis'];

const BANK = {
  'present_simple|aff': [
    ['I study English every day.', 'Yo estudio inglés todos los días.'],
    ['She eats breakfast at seven.', 'Ella desayuna a las siete.'],
    ['We buy coffee before class.', 'Compramos café antes de clase.'],
    ['My brother works at a bank.', 'Mi hermano trabaja en un banco.'],
    ['They speak Spanish at home.', 'Ellos hablan español en casa.'],
    ['He reads the news on his phone every morning.', 'Él lee las noticias en su teléfono cada mañana.'],
    ['The students attend class on Mondays.', 'Los estudiantes asisten a clase los lunes.'],
    ['Maria walks to the university with her friends.', 'María camina a la universidad con sus amigas.']
  ],
  'present_simple|neg': [
    ['I do not drink coffee at night.', 'No tomo café por la noche.'],
    ['He does not eat breakfast at home.', 'Él no desayuna en casa.'],
    ['We do not study on Sundays.', 'No estudiamos los domingos.'],
    ['She does not watch television in the morning.', 'Ella no ve televisión por la mañana.'],
    ['They do not speak English in the cafeteria.', 'Ellos no hablan inglés en la cafetería.'],
    ['My teacher does not give homework on Fridays.', 'Mi profesor no deja tarea los viernes.'],
    ['You do not need a laptop for this class.', 'No necesitas una laptop para esta clase.'],
    ['The bus does not stop near my house.', 'El autobús no para cerca de mi casa.']
  ],
  'present_simple|q': [
    ['Do you study at the library?', '¿Estudias en la biblioteca?'],
    ['Does she eat lunch at the university?', '¿Ella almuerza en la universidad?'],
    ['Do they work on weekends?', '¿Ellos trabajan los fines de semana?'],
    ['Does he buy breakfast every morning?', '¿Él compra el desayuno cada mañana?'],
    ['Do we have class on Tuesday?', '¿Tenemos clase el martes?'],
    ['Does your sister speak French?', '¿Tu hermana habla francés?'],
    ['Do you listen to music while you study?', '¿Escuchas música mientras estudias?'],
    ['Does the teacher read the answers in class?', '¿El profesor lee las respuestas en clase?']
  ],
  'present_continuous|aff': [
    ['I am studying for my exam now.', 'Estoy estudiando para mi examen ahora.'],
    ['She is eating lunch right now.', 'Ella está almorzando ahora mismo.'],
    ['We are waiting for the teacher.', 'Estamos esperando al profesor.'],
    ['They are playing soccer at the park.', 'Ellos están jugando fútbol en el parque.'],
    ['He is buying breakfast at the cafeteria.', 'Él está comprando el desayuno en la cafetería.'],
    ['You are using my laptop at the moment.', 'Estás usando mi laptop en este momento.'],
    ['My mother is cooking dinner in the kitchen.', 'Mi mamá está cocinando la cena en la cocina.'],
    ['The students are writing an essay in class today.', 'Los estudiantes están escribiendo un ensayo en clase hoy.']
  ],
  'present_continuous|neg': [
    ['I am not working today.', 'Hoy no estoy trabajando.'],
    ['He is not sleeping now.', 'Él no está durmiendo ahora.'],
    ['We are not watching a movie.', 'No estamos viendo una película.'],
    ['She is not talking on the phone right now.', 'Ella no está hablando por teléfono ahora mismo.'],
    ['They are not studying in the library today.', 'Hoy ellos no están estudiando en la biblioteca.'],
    ['You are not listening to the teacher.', 'No estás escuchando al profesor.'],
    ['The bus is not coming at the moment.', 'El autobús no viene en este momento.'],
    ['Carlos is not eating at the cafeteria this week.', 'Carlos no está comiendo en la cafetería esta semana.']
  ],
  'present_continuous|q': [
    ['Are you studying now?', '¿Estás estudiando ahora?'],
    ['Is she cooking dinner?', '¿Ella está cocinando la cena?'],
    ['Are they waiting for the bus?', '¿Ellos están esperando el autobús?'],
    ['Is he reading a book in the library?', '¿Él está leyendo un libro en la biblioteca?'],
    ['Are we starting the class now?', '¿Estamos empezando la clase ahora?'],
    ['Am I writing the answer correctly?', '¿Estoy escribiendo la respuesta correctamente?'],
    ['Is your brother buying breakfast at the cafeteria?', '¿Tu hermano está comprando el desayuno en la cafetería?'],
    ['Are the students taking notes in class today?', '¿Los estudiantes están tomando apuntes en clase hoy?']
  ],
  'past_simple|aff': [
    ['I studied English yesterday.', 'Ayer estudié inglés.'],
    ['She ate breakfast at home.', 'Ella desayunó en casa.'],
    ['We bought coffee before the exam.', 'Compramos café antes del examen.'],
    ['He walked to the university last week.', 'Él caminó a la universidad la semana pasada.'],
    ['They played soccer after class.', 'Ellos jugaron fútbol después de clase.'],
    ['My teacher spoke about the exam yesterday.', 'Mi profesor habló del examen ayer.'],
    ['Maria wrote an essay for her class last night.', 'María escribió un ensayo para su clase anoche.'],
    ['We watched a movie with our friends on Saturday.', 'Vimos una película con nuestros amigos el sábado.']
  ],
  'past_simple|neg': [
    ['I did not study last night.', 'No estudié anoche.'],
    ['She did not eat breakfast yesterday.', 'Ella no desayunó ayer.'],
    ['We did not go to class on Friday.', 'No fuimos a clase el viernes.'],
    ['He did not buy a coffee this morning.', 'Él no compró un café esta mañana.'],
    ['They did not speak English at the party.', 'Ellos no hablaron inglés en la fiesta.'],
    ['You did not read the question carefully.', 'No leíste la pregunta con cuidado.'],
    ['The teacher did not give us homework yesterday.', 'El profesor no nos dejó tarea ayer.'],
    ['Luis did not watch television after dinner.', 'Luis no vio televisión después de la cena.']
  ],
  'past_simple|q': [
    ['Did you study yesterday?', '¿Estudiaste ayer?'],
    ['Did she eat breakfast at home?', '¿Ella desayunó en casa?'],
    ['Did they go to the library?', '¿Ellos fueron a la biblioteca?'],
    ['Did he buy the book for class?', '¿Él compró el libro para la clase?'],
    ['Did we have a quiz last week?', '¿Tuvimos una prueba la semana pasada?'],
    ['Did your friends call you last night?', '¿Tus amigos te llamaron anoche?'],
    ['Did the teacher explain the lesson again?', '¿El profesor explicó la lección otra vez?'],
    ['Did you walk to the university this morning?', '¿Caminaste a la universidad esta mañana?']
  ]
};

export const SENTENCES = Object.entries(BANK).flatMap(([k, list]) => { const [t, m] = k.split('|'); return list.map(([en, es]) => ({t, m, en, es})); });

// Recordatorio de la norma que se muestra al terminar cada oración.
export const RULES = {
  'present_simple|aff': 'Con he, she e it el verbo lleva -s o -es; con I, you, we y they queda en su forma base.',
  'present_simple|neg': 'Se usa do not (I, you, we, they) o does not (he, she, it) + el verbo en forma base. El verbo no lleva -s.',
  'present_simple|q': 'Empieza con Do o Does (con he, she, it) + sujeto + verbo en forma base.',
  'present_continuous|aff': 'am (con I), is (he, she, it) o are (you, we, they) + el verbo con -ing.',
  'present_continuous|neg': 'La palabra not va justo después de am, is o are, y el verbo lleva -ing.',
  'present_continuous|q': 'El auxiliar am, is o are va al inicio, antes del sujeto, y el verbo lleva -ing.',
  'past_simple|aff': 'El verbo va en pasado (-ed si es regular, o una forma propia si es irregular) y no cambia con el sujeto.',
  'past_simple|neg': 'Se usa did not + el verbo en forma base: did ya marca el pasado.',
  'past_simple|q': 'Empieza con Did + sujeto + verbo en forma base.'
};
