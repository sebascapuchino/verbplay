// Nivel de uso de cada verbo: qué tan cotidiano es, no qué tan difícil es de conjugar.
// Puntaje de cotidianidad (1 a 5): 5 = se usa todos los días · 4 = frecuente · 3 = ocasional · 2 = poco habitual · 1 = muy específico o raro.
// Nivel: 4–5 Sencillo · 3 Intermedio · 1–2 Complejo. Sin puntaje propio: 3 (general) o 2 (verbos de una carpeta específica).
// Esta es una clasificación inicial curada a mano; para corregir un verbo, llévalo a la lista del puntaje que le corresponde.
const group = (score, text) => text.split(' ').map(v => [v, score]);
const SCORES = Object.fromEntries([
  ...group(3, 'direct produce promote review capture project compose tune drum row box sprint pedal pitch sort filter link store format boot log stream scan scroll sketch polish dye stir blend mash crush sip steam plate season sprinkle stuff dissolve roast dice grate'),
  ...group(5, 'answer ask open love learn help be begin bring buy break call change clean close cook count cut dance decide do drink drive eat enjoy explain feel find finish follow forget give go happen have hear hope keep know laugh let like listen live look lose make meet miss move need pay plan play practice put read relax remember run say see sell send share show sing sit sleep smile speak spend stand start stay stop study swim take talk teach thank think travel try turn understand use visit wait wake walk want wash watch wear win work worry write'),
  ...group(4, 'accept add agree allow arrive avoid act apply become believe build book breathe brush carry catch celebrate check choose climb collect compare complete connect copy cover create cross cry chat describe design die discuss draw dream dress drop dry depend delete download earn enter exercise expect end fall fight fill fish fit fix fly fail grow guess hate hit hold hug hurry hurt imagine improve include invite introduce join jump kick kill kiss knock lead lie lift lock manage marry mind mix name notice note offer order own paint pass pick please point prefer prepare press print promise protect pull push pack park rain raise reach realize receive record repeat reply rest return ride ring save set shake shout smell spell steal sign smoke snow taste throw touch train translate trust type tie update upload vote warn wish wonder remove complain remain pretend form chop slice peel chew swallow toast film edit code click restart surf skate ski stretch score sew'),
  ...group(2, 'bend bounce broadcast bless carve dedicate educate embrace employ emerge fetch fasten glow grind govern generate gamble gaze grant harvest hum haunt inherit inspect imitate investigate irritate justify juggle jam jail kneel kidnap multiply murmur modify mold neglect nurse nail number nominate narrate nudge nibble omit oppose outline oil overflow qualify quarrel tremble unfold urge undergo unify vanish vibrate validate wander weave wound withdraw yield yank zap zone scrub snap situate stomp stride swell found fascinate boast pant toy rank hatch level cloud finalize plot utilize howl plunge dodge jerk juice knot vacate ventilate'),
  ...group(1, 'jolt jab jeer jot knead kindle mourn nourish originate quench quiver quicken quake utter uphold unveil usher vanquish venture vent yearn yelp yap yoke zigzag flop inhabit humiliate hypnotize pilfer hospitalize vow neutralize normalize breach usurp anoint outrage urbanize darn jostle capsize jar jinx keel kowtow quantify quarry quibble quell quilt veil')
]);

export const LEVEL_NAME = {easy: 'Sencillo', mid: 'Intermedio', hard: 'Complejo'};
export const LEVEL_HELP = {easy: 'Sencillo · uso diario', mid: 'Intermedio · uso ocasional', hard: 'Complejo · muy específicos'};
export const scoreOf = w => {
  const base = String((w && w.en) || '').toLowerCase().trim().split(/\s+/)[0];
  return Object.hasOwn(SCORES, base) ? SCORES[base] : (w && w.area ? 2 : 3);
};
export const levelOf = w => { const s = scoreOf(w); return s >= 4 ? 'easy' : s === 3 ? 'mid' : 'hard'; };
