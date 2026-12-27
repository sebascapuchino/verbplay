import {$, esc, shuffle, rnd} from '../core/utils.js';
import {state, addT} from '../core/state.js';
import {track} from '../core/stats.js';
import {record, gid} from '../core/mastery.js';
import {G, info, progress, endGame} from './engine.js';
import {verbsPool, enabledTenses, MODE_LABEL} from './g-common.js';
import {SUBJECTS, tenseById, make, is3} from '../grammar/tenses.js';
import {verbForms} from '../grammar/conjugator.js';

// Reto de 20 segundos (estilo concurso): cada pregunta tiene 4 opciones y 20 segundos.
// Al responder (o al acabarse el tiempo) se explica el porqué y se da un ejemplo. Solo usa los tiempos evaluados.
const CORE = ['present_simple', 'present_continuous', 'past_simple'];
const MODES = ['aff', 'neg', 'q'];
const SECONDS = 20;
const TIME = {
  present_simple: ['every day', 'on Mondays', 'at night', 'in the morning'],
  present_continuous: ['now', 'right now', 'at the moment'],
  past_simple: ['yesterday', 'last night', 'two days ago', 'last week']
};
const SIG = {
  present_simple: ['always', 'usually', 'often', 'every day', 'on Mondays'],
  present_continuous: ['now', 'right now', 'at the moment'],
  past_simple: ['yesterday', 'last night', 'last week', 'two days ago']
};
const ROLES = ['Sujeto', 'Auxiliar', 'Negación', 'Verbo principal', 'Complemento'];
const ROLE_WHY = {
  'Sujeto': 'El sujeto es quien realiza la acción (I, you, he, she, it, we, they o un nombre). En la fórmula es la S.',
  'Auxiliar': 'El auxiliar (do, does, did o am, is, are) ayuda a formar negativas, preguntas y el presente continuo. Va antes del verbo principal; en las preguntas, antes del sujeto.',
  'Negación': 'La palabra not niega la oración y va justo después del auxiliar.',
  'Verbo principal': 'El verbo principal expresa la acción. Su forma depende del tiempo: base, con -s/-es, en pasado o con -ing.',
  'Complemento': 'El complemento completa la oración con información extra (lugar, tiempo, objeto). Va después del verbo.'
};
const AUX_WHY = {
  do: 'En presente simple, con I, you, we y they se usa do para negar y preguntar.',
  does: 'En presente simple, con he, she e it se usa does; el verbo principal vuelve a su forma base (sin -s).',
  did: 'En pasado simple, did sirve para todos los sujetos en negativas y preguntas, y el verbo vuelve a su forma base.',
  am: 'En presente continuo, am se usa solo con I.',
  is: 'En presente continuo, is se usa con he, she e it.',
  are: 'En presente continuo, are se usa con you, we y they.'
};
const DO_FAM = ['do', 'does', 'did'], BE_FAM = ['am', 'is', 'are'];

const coreTenses = () => { const on = enabledTenses('verb').filter(t => CORE.includes(t.id)); return on.length ? on : CORE.map(tenseById); };
// Posición del verbo principal según el tiempo y el tipo de oración.
const vIdx = (id, m) => m === 'aff' ? (id === 'present_continuous' ? 2 : 1) : m === 'neg' ? 3 : 2;

// Oración completa con un complemento de tiempo al final (every day, now, yesterday...).
function sentence(t, s, w, m, time) {
  const r = make(t.id, s, w.en, m), tokens = [...r.tokens, ...(time || rnd(TIME[t.id])).split(' ')];
  return {tokens, auxIdx: r.auxIdx, text: tokens.join(' ') + (m === 'q' ? '?' : '.')};
}
const blankHtml = (tokens, k, m) => `<div class='big' style='font-size:1.5rem'>${esc(tokens.map((x, j) => j === k ? '_____' : x).join(' ') + (m === 'q' ? '?' : '.'))}</div>`;

function qFormula(T, verbs) {
  const t = rnd(T), m = rnd(MODES), good = t.formula[m];
  const bad = shuffle([...new Set(CORE.flatMap(id => MODES.map(k => tenseById(id).formula[k])))].filter(x => x !== good)).slice(0, 3);
  return {
    prompt: `¿Cuál es la fórmula del <b>${esc(t.name)}</b> en oración <b>${MODE_LABEL[m]}</b>?`,
    opts: [good, ...bad], correct: good, f: good,
    why: `Se usa para: ${t.use} Señales frecuentes: ${t.signals}.`,
    ex: sentence(t, rnd(SUBJECTS).en, rnd(verbs), m).text, meta: {tense: t.id, mode: m}
  };
}

function qAux(T, verbs) {
  for (let n = 0; n < 40; n++) {
    const t = rnd(T), m = rnd(MODES), r = sentence(t, rnd(SUBJECTS).en, rnd(verbs), m);
    if (r.auxIdx < 0) continue;
    const a = r.tokens[r.auxIdx].toLowerCase(), fam = DO_FAM.includes(a) ? DO_FAM : BE_FAM, other = DO_FAM.includes(a) ? BE_FAM : DO_FAM;
    return {
      prompt: `Completa con el auxiliar correcto (${esc(t.name)}, ${MODE_LABEL[m]}):${blankHtml(r.tokens, r.auxIdx, m)}`,
      opts: [a, ...fam.filter(x => x !== a), rnd(other)], correct: a, f: t.formula[m],
      why: AUX_WHY[a], ex: r.text, meta: {tense: t.id, mode: m}
    };
  }
  return qFormula(T, verbs);
}

const verbWhy = (t, m, s) => m !== 'aff' && t.id !== 'present_continuous'
  ? 'Después de do, does o did el verbo vuelve a su forma base: el auxiliar ya marca el tiempo.'
  : t.id === 'present_simple' ? (is3(s) ? 'Presente simple afirmativo con he, she e it: el verbo lleva -s o -es.' : 'Presente simple afirmativo con I, you, we y they: el verbo queda en su forma base.')
  : t.id === 'past_simple' ? 'Pasado simple afirmativo: el verbo va en pasado (-ed si es regular, o una forma propia si es irregular).'
  : 'Presente continuo: am, is o are + el verbo con -ing.';

function qVerb(T, verbs) {
  for (let n = 0; n < 40; n++) {
    const t = rnd(T), m = rnd(MODES), s = rnd(SUBJECTS).en, w = rnd(verbs), f = verbForms(w.en), forms = [f.b, f.third, f.past, f.ing];
    if (new Set(forms).size < 4) continue;
    const r = sentence(t, s, w, m), k = vIdx(t.id, m), good = r.tokens[k];
    if (!forms.includes(good)) continue;
    return {
      prompt: `Completa con la forma correcta de <b>(${esc(f.b)})</b> · ${esc(t.name)}, ${MODE_LABEL[m]}:${blankHtml(r.tokens, k, m)}`,
      opts: forms, correct: good, f: t.formula[m], why: verbWhy(t, m, s), ex: r.text, meta: {tense: t.id, mode: m}
    };
  }
  return qFormula(T, verbs);
}

function qRole(T, verbs) {
  const t = rnd(T), m = rnd(MODES), r = sentence(t, rnd(SUBJECTS).en, rnd(verbs), m), vi = vIdx(t.id, m);
  const roleOf = k => k === (m === 'q' ? 1 : 0) ? 'Sujeto' : k === r.auxIdx ? 'Auxiliar' : (m === 'neg' && k === r.auxIdx + 1) ? 'Negación' : k === vi ? 'Verbo principal' : 'Complemento';
  const roles = r.tokens.map((_, k) => roleOf(k)), role = rnd([...new Set(roles)]);
  const html = r.tokens.map((x, k) => roles[k] === role ? `<span class='tag' style='background:var(--acc);color:#fff;font-size:inherit'>${esc(x)}</span>` : esc(x)).join(' ') + (m === 'q' ? '?' : '.');
  return {
    prompt: `¿Qué función cumple la parte resaltada? (${esc(t.name)}, ${MODE_LABEL[m]})<div class='big' style='font-size:1.5rem'>${html}</div>`,
    opts: [role, ...shuffle(ROLES.filter(x => x !== role)).slice(0, 3)], correct: role, f: t.formula[m],
    why: ROLE_WHY[role], ex: r.text, meta: {tense: t.id, mode: m}
  };
}

function qSignal(T, verbs) {
  const t = rnd(T), sig = rnd(SIG[t.id]), extra = rnd(['Presente perfecto', 'Pasado continuo', 'Futuro con will']);
  return {
    prompt: `Si en la oración aparece «<b>${esc(sig)}</b>», ¿qué tiempo suele usarse?`,
    opts: [...CORE.map(id => tenseById(id).name), extra], correct: t.name, f: t.formula.aff,
    why: `${t.name}: ${t.use}`, ex: sentence(t, rnd(SUBJECTS).en, rnd(verbs), 'aff', sig).text, meta: {tense: t.id}
  };
}

function makeQ(verbs) {
  const T = coreTenses(), kinds = [qFormula, qAux, qVerb, qVerb, qRole, qSignal];
  for (let n = 0; n < 10; n++) {
    const q = rnd(kinds)(T, verbs);
    if (new Set(q.opts).size === 4 && q.opts.includes(q.correct)) return {...q, opts: shuffle(q.opts)};
  }
  return qSignal(T, verbs);
}

export function run() {
  const verbs = verbsPool(), N = state.cfg.rounds;
  if (verbs.length < 3) { G().innerHTML = `<p class='mut'>Esta carpeta tiene muy pocos verbos. Cambia «Practicar con».</p>`; return; }
  let i = 0, score = 0, ok = 0, streak = 0;
  (function next() {
    if (i >= N) return endGame('Reto de 20 segundos', score, `${ok} de ${N} correctas`);
    const q = makeQ(verbs);
    let left = SECONDS, done = false, timer;
    state.curW = null; info(`⏱ ${left} s`);
    G().innerHTML = progress(i, N)
      + `<div class='mut center'>Pregunta ${i + 1}/${N} · Racha ${streak} · ⭐${score}</div>`
      + `<div class='bar'><i id='tBar' style='width:100%;transition:width 1s linear'></i></div>`
      + `<div class='center'>${q.prompt}</div>`
      + `<div class='opts' style='margin-top:12px'>${q.opts.map((o, k) => `<button data-k='${k}'>${'ABCD'[k]} · ${esc(o)}</button>`).join('')}</div>`
      + `<div id='qFb' role='status' aria-live='polite' style='margin-top:14px'></div>`;
    const finish = k => {
      if (done) return;
      done = true; clearInterval(timer);
      const good = k >= 0 && q.opts[k] === q.correct, bonus = good ? Math.min(5, Math.ceil(left / 4)) : 0;
      track(good, q.meta);
      if (q.meta.tense && q.meta.mode) record(gid(q.meta.tense, q.meta.mode), good);
      if (good) { ok++; streak++; score += 10 + bonus; } else streak = 0;
      G().querySelectorAll('[data-k]').forEach(b => {
        b.disabled = true;
        if (q.opts[+b.dataset.k] === q.correct) { b.classList.add('right'); b.style.opacity = 1; }
        else if (+b.dataset.k === k) { b.classList.add('wrong'); b.style.opacity = 1; }
      });
      const head = k < 0 ? '⏰ Se acabó el tiempo.' : good ? `✅ ¡Correcto!${bonus ? ' Bonus de rapidez +' + bonus : ''}` : '❌ No era esa.';
      $('#qFb').innerHTML = `<p><b>${esc(head)}</b>${good ? '' : ' La correcta es: <b>' + esc(q.correct) + '</b>'}</p>`
        + `<p><b>Por qué:</b> ${esc(q.why)}</p><p><b>Fórmula:</b> ${esc(q.f)}</p><p><b>Ejemplo:</b> ${esc(q.ex)}</p>`
        + `<div class='row center'><button id='qNext'>${i + 1 >= N ? 'Terminar' : 'Siguiente'}</button></div>`;
      info(good ? `⭐${score}` : '');
      $('#qNext').onclick = () => { i++; next(); };
      $('#qNext').focus();
    };
    G().querySelectorAll('[data-k]').forEach(b => b.onclick = () => finish(+b.dataset.k));
    timer = addT(setInterval(() => {
      left--; info(`⏱ ${Math.max(left, 0)} s`);
      const bar = $('#tBar'); if (bar) { bar.style.width = Math.max(left, 0) / SECONDS * 100 + '%'; if (left <= 5) bar.style.background = 'var(--bad)'; }
      if (left <= 0) finish(-1);
    }, 1000));
  })();
}
