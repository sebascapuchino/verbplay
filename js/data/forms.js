// Formas que se muestran en las tarjetas del diccionario cuando el admin las habilita.
// Las claves past / participle / gerund tienen reglas automáticas (js/grammar/conjugator.js).
export const DEFAULT_FORMS = [
  {key: 'past', label: 'Pasado simple', enabled: false},
  {key: 'participle', label: 'Participio', enabled: false},
  {key: 'gerund', label: 'Gerundio (-ing / -ando)', enabled: false}
];
