import GEN from './words-general.js';
import AREAS from './words-areas.js';

// Convierte el texto 'es|en;es|en' en objetos de palabra. Los duplicados (por inglés) se descartan al cargar.
const parse = (s, area) => s.split(';').map(x => x.trim()).filter(Boolean).map(x => {
  const [es, en] = x.split('|');
  const w = {es: es.trim(), en: en.trim(), type: 'verb', seed: true};
  if (area) w.area = area;
  return w;
});

export const SEED = [...parse(GEN), ...Object.entries(AREAS).flatMap(([a, s]) => parse(s, a))];
