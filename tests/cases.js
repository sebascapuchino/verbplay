// Pruebas de VerbPlay. Se ejecutan abriendo /tests/ en el navegador o con «npm test» (Node 18 o superior).
// Cada prueba reúne todos sus fallos en un solo mensaje para que se vea de un vistazo qué corregir.
import {third, ing, past, part, verbForms, esForm, isIrregular} from '../js/grammar/conjugator.js';
import {make, TENSES, SUBJECTS} from '../js/grammar/tenses.js';
import {EVALUATED} from '../js/grammar/evaluated.js';
import {SENTENCES, RULES} from '../js/data/sentences.js';

const fail = bad => { if (bad.length) throw new Error(bad.length + ' fallo(s): ' + bad.join(' | ')); };

// [3.ª persona, -ing, pasado, participio]
const EN = {
  begin: ['begins', 'beginning', 'began', 'begun'], forget: ['forgets', 'forgetting', 'forgot', 'forgotten'],
  quit: ['quits', 'quitting', 'quit', 'quit'], admit: ['admits', 'admitting', 'admitted', 'admitted'],
  prefer: ['prefers', 'preferring', 'preferred', 'preferred'], refer: ['refers', 'referring', 'referred', 'referred'],
  permit: ['permits', 'permitting', 'permitted', 'permitted'], occur: ['occurs', 'occurring', 'occurred', 'occurred'],
  commit: ['commits', 'committing', 'committed', 'committed'], control: ['controls', 'controlling', 'controlled', 'controlled'],
  regret: ['regrets', 'regretting', 'regretted', 'regretted'], submit: ['submits', 'submitting', 'submitted', 'submitted'],
  transfer: ['transfers', 'transferring', 'transferred', 'transferred'],
  plan: ['plans', 'planning', 'planned', 'planned'], stop: ['stops', 'stopping', 'stopped', 'stopped'],
  shop: ['shops', 'shopping', 'shopped', 'shopped'], drop: ['drops', 'dropping', 'dropped', 'dropped'],
  wrap: ['wraps', 'wrapping', 'wrapped', 'wrapped'], stir: ['stirs', 'stirring', 'stirred', 'stirred'],
  chat: ['chats', 'chatting', 'chatted', 'chatted'], quiz: ['quizzes', 'quizzing', 'quizzed', 'quizzed'],
  study: ['studies', 'studying', 'studied', 'studied'], carry: ['carries', 'carrying', 'carried', 'carried'],
  cry: ['cries', 'crying', 'cried', 'cried'], play: ['plays', 'playing', 'played', 'played'],
  enjoy: ['enjoys', 'enjoying', 'enjoyed', 'enjoyed'], watch: ['watches', 'watching', 'watched', 'watched'],
  fix: ['fixes', 'fixing', 'fixed', 'fixed'], pass: ['passes', 'passing', 'passed', 'passed'],
  go: ['goes', 'going', 'went', 'gone'], do: ['does', 'doing', 'did', 'done'], have: ['has', 'having', 'had', 'had'],
  echo: ['echoes', 'echoing', 'echoed', 'echoed'], tattoo: ['tattoos', 'tattooing', 'tattooed', 'tattooed'],
  ski: ['skis', 'skiing', 'skied', 'skied'], panic: ['panics', 'panicking', 'panicked', 'panicked'],
  visit: ['visits', 'visiting', 'visited', 'visited'], open: ['opens', 'opening', 'opened', 'opened'],
  listen: ['listens', 'listening', 'listened', 'listened'], offer: ['offers', 'offering', 'offered', 'offered'],
  happen: ['happens', 'happening', 'happened', 'happened'], travel: ['travels', 'traveling', 'traveled', 'traveled'],
  die: ['dies', 'dying', 'died', 'died'], tie: ['ties', 'tying', 'tied', 'tied'],
  see: ['sees', 'seeing', 'saw', 'seen'], agree: ['agrees', 'agreeing', 'agreed', 'agreed'],
  dye: ['dyes', 'dyeing', 'dyed', 'dyed'], argue: ['argues', 'arguing', 'argued', 'argued'],
  love: ['loves', 'loving', 'loved', 'loved'], use: ['uses', 'using', 'used', 'used'],
  make: ['makes', 'making', 'made', 'made'], take: ['takes', 'taking', 'took', 'taken'],
  write: ['writes', 'writing', 'wrote', 'written'], eat: ['eats', 'eating', 'ate', 'eaten'],
  teach: ['teaches', 'teaching', 'taught', 'taught'], buy: ['buys', 'buying', 'bought', 'bought'],
  swim: ['swims', 'swimming', 'swam', 'swum'], run: ['runs', 'running', 'ran', 'run'],
  sit: ['sits', 'sitting', 'sat', 'sat'], put: ['puts', 'putting', 'put', 'put'], cut: ['cuts', 'cutting', 'cut', 'cut'],
  get: ['gets', 'getting', 'got', 'gotten'],
  show: ['shows', 'showing', 'showed', 'shown'], mean: ['means', 'meaning', 'meant', 'meant'],
  sweep: ['sweeps', 'sweeping', 'swept', 'swept'], stick: ['sticks', 'sticking', 'stuck', 'stuck'],
  strike: ['strikes', 'striking', 'struck', 'struck'], spread: ['spreads', 'spreading', 'spread', 'spread'],
  split: ['splits', 'splitting', 'split', 'split'], shrink: ['shrinks', 'shrinking', 'shrank', 'shrunk'],
  bind: ['binds', 'binding', 'bound', 'bound'], wind: ['winds', 'winding', 'wound', 'wound'],
  bear: ['bears', 'bearing', 'bore', 'borne'], forbid: ['forbids', 'forbidding', 'forbade', 'forbidden'],
  withdraw: ['withdraws', 'withdrawing', 'withdrew', 'withdrawn'], overcome: ['overcomes', 'overcoming', 'overcame', 'overcome'],
  // compuestos con prefijo y excepciones
  rewrite: ['rewrites', 'rewriting', 'rewrote', 'rewritten'], redo: ['redoes', 'redoing', 'redid', 'redone'],
  rebuild: ['rebuilds', 'rebuilding', 'rebuilt', 'rebuilt'], unwind: ['unwinds', 'unwinding', 'unwound', 'unwound'],
  mistake: ['mistakes', 'mistaking', 'mistook', 'mistaken'], forecast: ['forecasts', 'forecasting', 'forecast', 'forecast'],
  reset: ['resets', 'resetting', 'reset', 'reset'], relay: ['relays', 'relaying', 'relayed', 'relayed']
};
const ES = [
  ['hablar', 'past', 'habló'], ['hablar', 'participle', 'hablado'], ['hablar', 'gerund', 'hablando'],
  ['comer', 'past', 'comió'], ['vivir', 'participle', 'vivido'], ['sentarse', 'past', 'sentó'],
  ['leer', 'past', 'leyó'], ['leer', 'participle', 'leído'], ['leer', 'gerund', 'leyendo'],
  ['creer', 'past', 'creyó'], ['creer', 'participle', 'creído'], ['poseer', 'gerund', 'poseyendo'],
  ['construir', 'past', 'construyó'], ['construir', 'participle', 'construido'], ['construir', 'gerund', 'construyendo'],
  ['huir', 'past', 'huyó'], ['huir', 'gerund', 'huyendo'], ['seguir', 'past', 'siguió'],
  ['caer', 'past', 'cayó'], ['caer', 'participle', 'caído'], ['traer', 'participle', 'traído'], ['oír', 'participle', 'oído'], ['reír', 'participle', 'reído'],
  ['componer', 'past', 'compuso'], ['componer', 'participle', 'compuesto'], ['mantener', 'past', 'mantuvo'],
  ['prevenir', 'past', 'previno'], ['prevenir', 'gerund', 'previniendo'],
  ['predecir', 'past', 'predijo'], ['predecir', 'participle', 'predicho'], ['predecir', 'gerund', 'prediciendo'],
  ['bendecir', 'past', 'bendijo'], ['bendecir', 'participle', 'bendecido'],
  ['deshacer', 'past', 'deshizo'], ['deshacer', 'participle', 'deshecho'],
  ['traducir', 'past', 'tradujo'], ['conducir', 'past', 'condujo'],
  ['describir', 'participle', 'descrito'], ['escribir', 'participle', 'escrito'],
  ['devolver', 'participle', 'devuelto'], ['volver', 'past', 'volvió'], ['volver', 'participle', 'vuelto'],
  ['resolver', 'participle', 'resuelto'], ['disolver', 'participle', 'disuelto'],
  ['abrir', 'participle', 'abierto'], ['descubrir', 'participle', 'descubierto'],
  ['pedir', 'past', 'pidió'], ['pedir', 'gerund', 'pidiendo'], ['sugerir', 'past', 'sugirió'], ['convertir', 'gerund', 'convirtiendo'],
  ['dormir', 'past', 'durmió'], ['andar', 'past', 'anduvo'], ['ir', 'past', 'fue'], ['ir', 'gerund', 'yendo']
];
const SENT = {
  'present_simple': {aff: [['she', 'play'], 'She plays.'], neg: [['I', 'study'], 'I do not study.'], q: [['he', 'go'], 'Does he go?']},
  'present_continuous': {aff: [['they', 'run'], 'They are running.'], neg: [['I', 'begin'], 'I am not beginning.'], q: [['it', 'stop'], 'Is it stopping?']},
  'past_simple': {aff: [['she', 'quit'], 'She quit.'], neg: [['we', 'forget'], 'We did not forget.'], q: [['it', 'stop'], 'Did it stop?']}
};

export const cases = [
  ['Inglés: 3.ª persona, -ing, pasado y participio de ' + Object.keys(EN).length + ' verbos', () => {
    const bad = [];
    for (const [v, exp] of Object.entries(EN)) {
      const got = [third(v), ing(v), past(v), part(v)];
      exp.forEach((e, i) => { if (got[i] !== e) bad.push(`${v}[${['3.ª', '-ing', 'pasado', 'participio'][i]}] esperado «${e}», salió «${got[i]}»`); });
    }
    fail(bad);
  }],
  ['Inglés: verbForms une todas las formas y conserva el resto de la frase', () => {
    const f = verbForms('to go home');
    const got = [f.b, f.r, f.third, f.ing, f.past, f.part].join('|');
    if (got !== 'go|home|goes|going|went|gone') throw new Error(got);
  }],
  ['Inglés: se reconocen los irregulares y los compuestos', () => {
    const bad = [];
    ['go', 'begin', 'show', 'rewrite', 'redo', 'overcome', 'mistake', 'forecast', 'reset'].forEach(v => { if (!isIrregular(v)) bad.push(v + ' debería ser irregular'); });
    ['play', 'relay', 'study', 'visit', 'admit', 'panic'].forEach(v => { if (isIrregular(v)) bad.push(v + ' debería ser regular'); });
    fail(bad);
  }],
  ['Español: pasado, participio y gerundio (' + ES.length + ' formas)', () => {
    const bad = [];
    ES.forEach(([v, k, e]) => { const g = esForm(v, k); if (g !== e) bad.push(`${v} (${k}) esperado «${e}», salió «${g}»`); });
    fail(bad);
  }],
  ['Oraciones: make() arma bien los tiempos evaluados', () => {
    const bad = [];
    for (const [id, modes] of Object.entries(SENT)) for (const [m, [[s, v], exp]] of Object.entries(modes)) {
      const got = make(id, s, v, m).text; if (got !== exp) bad.push(`${id}/${m} esperado «${exp}», salió «${got}»`);
    }
    const be = [['be_present', 'I', 'aff', 'I am happy.'], ['be_past', 'she', 'q', 'Was she happy?'], ['be_past', 'they', 'neg', 'They were not happy.']];
    be.forEach(([id, s, m, exp]) => { const got = make(id, s, 'be', m, 'happy').text; if (got !== exp) bad.push(`${id}/${m} esperado «${exp}», salió «${got}»`); });
    fail(bad);
  }],
  ['Fórmulas: cada tiempo evaluado tiene afirmativa, negativa y pregunta', () => {
    const bad = [];
    EVALUATED.forEach(id => {
      const t = TENSES.find(x => x.id === id);
      if (!t) { bad.push(id + ' no existe en TENSES'); return; }
      ['aff', 'neg', 'q'].forEach(m => { if (!t.formula || !t.formula[m]) bad.push(`${id} sin fórmula ${m}`); });
    });
    fail(bad);
  }],
  ['Frases: 72 oraciones, 8 por tiempo y tipo', () => {
    const bad = [], count = {};
    SENTENCES.forEach(s => { const k = s.t + '|' + s.m; count[k] = (count[k] || 0) + 1; });
    if (SENTENCES.length !== 72) bad.push('hay ' + SENTENCES.length + ' oraciones y deberían ser 72');
    Object.entries(count).forEach(([k, n]) => { if (n !== 8) bad.push(`${k} tiene ${n}`); });
    if (Object.keys(count).length !== 9) bad.push('faltan grupos');
    fail(bad);
  }],
  ['Frases: estructura correcta de cada oración', () => {
    const bad = [], seen = new Set(), starts = {present_simple: /^(Do|Does) /, present_continuous: /^(Am|Is|Are) /, past_simple: /^Did /};
    SENTENCES.forEach(s => {
      const w = s.en.slice(0, -1).split(' '), tag = `«${s.en}»`;
      if (seen.has(s.en)) bad.push('repetida ' + tag); seen.add(s.en);
      if (/'/.test(s.en)) bad.push('lleva contracción ' + tag);
      if (s.m === 'q' ? !s.en.endsWith('?') : !s.en.endsWith('.')) bad.push('puntuación ' + tag);
      if (s.m === 'q' && !starts[s.t].test(s.en)) bad.push('pregunta mal formada ' + tag);
      if (s.m === 'neg' && !w.includes('not')) bad.push('negativa sin not ' + tag);
      if (s.m === 'aff' && w.includes('not')) bad.push('afirmativa con not ' + tag);
      if (s.t === 'present_continuous' && !w.some(x => ['am', 'is', 'are'].includes(x.toLowerCase()))) bad.push('sin am/is/are ' + tag);
      if (s.t === 'past_simple' && s.m !== 'aff' && !w.some(x => x.toLowerCase() === 'did')) bad.push('sin did ' + tag);
      if (s.t === 'present_simple' && s.m !== 'aff' && !w.some(x => ['do', 'does'].includes(x.toLowerCase()))) bad.push('sin do/does ' + tag);
      if (w.length < 3 || w.length > 12) bad.push('longitud rara ' + tag);
      if (!s.es || !s.es.trim()) bad.push('sin traducción ' + tag);
      if (s.m === 'q' && !(s.es.startsWith('¿') && s.es.endsWith('?'))) bad.push('traducción sin ¿? ' + tag);
    });
    fail(bad);
  }],
  ['Frases: hay norma para cada tiempo y tipo', () => {
    const bad = [];
    ['present_simple', 'present_continuous', 'past_simple'].forEach(t => ['aff', 'neg', 'q'].forEach(m => { if (!RULES[t + '|' + m]) bad.push(t + '|' + m); }));
    fail(bad);
  }],
  ['Sujetos: están los 7 de siempre', () => { if (SUBJECTS.length !== 7) throw new Error('hay ' + SUBJECTS.length); }]
];
