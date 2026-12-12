// Rutas de un día: historias contadas en escenas. Para agregar una ruta, añade un objeto a ROUTES.
// Cada escena: time, emoji, place · es (traducción) · why (explicación al responder) · tip (id de js/data/tips.js; si fallas, alimenta tus puntos débiles)
// type 'choose': text con ___ + opts 'a|b|c' + a (índice de la correcta)
// type 'type':   text con ___ (la pista va entre paréntesis al final) + ans ('a|b' si hay varias válidas)
// type 'build':  build = oración completa que el jugador ordena palabra por palabra
export const ROUTES = [
  {id: 'present-day', emoji: '⏰', title: 'Un día normal', hero: 'Sofía', about: 'Presente simple: la rutina de Sofía, de 6:30 a 22:00.',
    scenes: [
      {time: '6:30', emoji: '⏰', place: 'Su cuarto', type: 'choose', text: 'Every morning, Sofía ___ up at 6:30.', opts: 'wakes|wake|is waking', a: 0,
        es: 'Cada mañana, Sofía se despierta a las 6:30.', why: 'Every morning indica un hábito: presente simple. Con she (Sofía) el verbo lleva -s.', tip: 'third-s'},
      {time: '6:45', emoji: '🪥', place: 'El baño', type: 'choose', text: 'She ___ her teeth every day.', opts: 'brushs|brushes|brush', a: 1,
        es: 'Se cepilla los dientes todos los días.', why: 'Los verbos que terminan en sh, ch, s, x, z u o agregan -es con he/she/it: brush → brushes.', tip: 'third-s'},
      {time: '7:00', emoji: '🍳', place: 'La cocina', type: 'choose', text: 'Sofía ___ breakfast at home.', opts: 'have|has|haves', a: 1,
        es: 'Sofía desayuna en casa.', why: 'Have/has: con he, she e it se usa has.', tip: 'have-has'},
      {time: '7:10', emoji: '🫓', place: 'La cocina', type: 'choose', text: '___ she eat arepas for breakfast?', opts: 'Do|Does|Is', a: 1,
        es: '¿Desayuna arepas?', why: 'Pregunta en presente simple: Do/Does + sujeto + verbo base. Con she, does.', tip: 'do-does'},
      {time: '7:20', emoji: '☕', place: 'La cocina', type: 'choose', text: 'She ___ drink coffee in the morning. She prefers tea.', opts: 'do not|does not|is not', a: 1,
        es: 'No toma café en la mañana. Prefiere el té.', why: 'Negativa en presente simple: does not + verbo base. El verbo (drink) no lleva -s.', tip: 'do-does'},
      {time: '7:45', emoji: '🚇', place: 'El metro', type: 'build', build: 'Does she take the metro?',
        es: '¿Ella toma el metro?', why: 'La pregunta empieza con el auxiliar: Does + sujeto + verbo base.', tip: 'question-order'},
      {time: '8:00', emoji: '🚇', place: 'El metro', type: 'type', text: 'She ___ to work by metro. (go)', ans: 'goes',
        es: 'Va al trabajo en metro.', why: 'Go termina en o: con she se agrega -es → goes.', tip: 'third-s'},
      {time: '9:00', emoji: '💻', place: 'La oficina', type: 'choose', text: 'Her friends ___ at the same company.', opts: 'work|works|working', a: 0,
        es: 'Sus amigos trabajan en la misma empresa.', why: 'Friends es plural (they): el verbo no lleva -s.', tip: 'third-s'},
      {time: '12:30', emoji: '🍽️', place: 'El comedor', type: 'choose', text: 'Sofía and Ana ___ lunch together.', opts: 'has|have|haves', a: 1,
        es: 'Sofía y Ana almuerzan juntas.', why: 'Sofía and Ana equivale a they: se usa have.', tip: 'have-has'},
      {time: '13:00', emoji: '💬', place: 'El comedor', type: 'choose', text: '___ they eat at the office?', opts: 'Do|Does|Are', a: 0,
        es: '¿Ellas comen en la oficina?', why: 'They va con do en las preguntas del presente simple.', tip: 'do-does'},
      {time: '15:00', emoji: '📚', place: 'La biblioteca', type: 'type', text: 'She ___ English every afternoon. (study)', ans: 'studies',
        es: 'Estudia inglés todas las tardes.', why: 'Study termina en consonante + y: cambia a -ies con she.', tip: 'third-s'},
      {time: '18:00', emoji: '⚽', place: 'El parque', type: 'choose', text: 'Her brothers ___ not play soccer on Mondays.', opts: 'do|does|are', a: 0,
        es: 'Sus hermanos no juegan fútbol los lunes.', why: 'Brothers es plural (they): do not + verbo base.', tip: 'do-does'},
      {time: '19:00', emoji: '🍲', place: 'La cocina', type: 'build', build: 'She does not cook dinner.',
        es: 'Ella no cocina la cena.', why: 'Negativa: sujeto + does not + verbo base.', tip: 'verb-base'},
      {time: '20:30', emoji: '📺', place: 'La sala', type: 'choose', text: 'What time ___ she go to bed?', opts: 'do|does|is', a: 1,
        es: '¿A qué hora se acuesta?', why: 'Pregunta con what time: What time + does + sujeto + verbo base.', tip: 'question-order'},
      {time: '22:00', emoji: '🌙', place: 'Su cuarto', type: 'choose', text: 'She usually ___ at 10 pm.', opts: 'sleeps|sleep|is sleeping', a: 0,
        es: 'Normalmente se duerme a las 10 pm.', why: 'Usually indica rutina: presente simple, con -s para she.', tip: 'time-signals'}
    ]}
];
