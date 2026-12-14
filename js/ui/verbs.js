import {esc, shuffle, clean} from '../core/utils.js';
import {state} from '../core/state.js';
import {track, flush} from '../core/stats.js';
import {verbForms} from '../grammar/conjugator.js';
import {IRR_EN} from '../data/irregulars.js';
import {levelOf, LEVEL_NAME, LEVEL_HELP} from '../data/levels.js';
import {screen} from './screens.js';

const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const labels = {past:'Pasado', part:'Participio', ing:'Forma -ing', third:'Con he/she/it'};
const variants = {learn:['learned / learnt','learned / learnt'], dream:['dreamed / dreamt','dreamed / dreamt'], dive:['dived / dove','dived'], burn:['burned / burnt','burned / burnt'], get:['got','gotten / got'], be:['was / were','been']};
function catalog() {
  const map = new Map();
  for (const w of state.words) {
    const en = clean(w.en);
    if (!/^[a-z]+$/.test(en)) continue;
    if (map.has(en)) { map.get(en).es.add(w.es); continue; }
    const f = verbForms(en), special = Object.hasOwn(variants,en);
    if (special) [f.past,f.part] = variants[en];
    if (en === 'be') f.third = 'is';
    if (en === 'lie') { f.past = 'lied'; f.part = 'lied'; }
    for (const [k,key] of [['past','past'],['part','participle'],['ing','gerund'],['third','third']]) {
      const x = w.forms?.[key]; if (x?.en && x.auto === false) f[k] = x.en;
    }
    const regular = en === 'lie' || (!special && !Object.hasOwn(IRR_EN,en));
    const type = special && !['be','get'].includes(en) ? 'Variantes' : regular ? 'Regular' : 'Irregular';
    map.set(en,{en,f,type,level:levelOf(w),es:new Set([w.es])});
  }
  return [...map.values()].sort((a,b)=>a.en.localeCompare(b.en,'en'));
}
function note(v) {
  if (v.en === 'be') return 'En presente: I am, he/she/it is, you/we/they are. En pasado: was o were según el sujeto.';
  if (v.en === 'lie') return 'Aquí lie significa mentir: lie → lied. Para recostarse, el mismo infinitivo tiene otras formas: lay → lain.';
  if (v.type === 'Variantes') return 'Tiene más de una forma de uso. Si ves dos opciones separadas por una barra, ambas se aceptan.';
  if (v.type === 'Irregular') return 'Aprende el pasado y el participio como un par: no se obtienen aplicando siempre la regla de -ed.';
  return `En el pasado regular suele añadirse -ed; fíjate en cómo queda esta palabra: ${v.en} → ${v.f.past}.`;
}
export function initVerbs() {
  const btn = document.createElement('button'); btn.className = 'sec'; btn.textContent = 'Verbos';
  document.getElementById('btnTips').after(btn);
  const view = document.createElement('section'); view.className = 'screen'; view.id = 'sVerbs';
  view.innerHTML = `<div class='row between'><button class='sec' data-back>← Menú</button><h2>Verbos</h2></div><div data-body></div>`;
  document.querySelector('main').append(view);
  const body = view.querySelector('[data-body]');
  let deck=[], seen=new Set(), i=0, quiz=[], q=0, correct=0;
  const home = () => {
    const all=catalog();
    body.innerHTML=`<div class='card'><h3>Prepara tu mazo</h3><p class='mut'>${all.length} verbos de una palabra, sin duplicados. El conteo usa el catálogo cargado.</p><div class='row'><label>Tarjetas <select id='vbNum'><option>5</option><option>10</option><option>20</option><option value='all'>Todas</option></select></label><label>Orden <select id='vbOrder'><option value='random'>Aleatorio</option><option value='az'>Alfabético</option><option value='mixed'>Mixto (alterna tipos)</option></select></label><label>Tipo <select id='vbType'><option value=''>Todos</option><option>Regular</option><option>Irregular</option><option>Variantes</option></select></label><label>Nivel de uso <select id='vbLevel'><option value=''>Todos los niveles</option><option value='easy'>${LEVEL_HELP.easy}</option><option value='mid'>${LEVEL_HELP.mid}</option><option value='hard'>${LEVEL_HELP.hard}</option></select></label><label>Inicial en inglés <select id='vbLetter'></select></label></div><p data-count role='status'></p><button data-start>Empezar repaso</button></div>`;
    const pick=id=>body.querySelector('#vb'+id), type=pick('Type'), level=pick('Level'), letter=pick('Letter'), start=body.querySelector('[data-start]');
    level.value=state.level;
    const filtered=()=>all.filter(v=>(!type.value||v.type===type.value)&&(!level.value||v.level===level.value));
    const selected=()=>filtered().filter(v=>!letter.value||v.en[0]===letter.value.toLowerCase());
    const count=()=>{ const n=selected().length; body.querySelector('[data-count]').textContent=`${n} disponibles · ${Math.min(n,pick('Num').value==='all'?n:+pick('Num').value)} en este mazo`; start.disabled=!n; };
    function updateLetters(){const old=letter.value, list=filtered(); letter.innerHTML=`<option value=''>Todas (${list.length})</option>`+[...letters].map(l=>`<option value='${l}'>${l} (${list.filter(v=>v.en[0]===l.toLowerCase()).length})</option>`).join(''); letter.value=old; count();}
    type.onchange=updateLetters; letter.onchange=pick('Num').onchange=count;
    level.onchange=()=>{state.level=level.value;localStorage.vp_level=state.level;updateLetters();};
    updateLetters();
    start.onclick=()=>{
      const src=selected(), order=pick('Order').value, n=pick('Num').value;
      if(order==='mixed') {const bins=['Regular','Irregular','Variantes'].map(t=>shuffle(src.filter(v=>v.type===t))); deck=[]; while(bins.some(b=>b.length)) for(const b of bins) if(b.length) deck.push(b.pop());}
      else deck=order==='az'?src:shuffle(src);
      if(n!=='all') deck=deck.slice(0,+n);
      i=0; seen=new Set(); card();
    };
  };
  function card(){
    const v=deck[i]; seen.add(i);
    body.innerHTML=`<article class='ficha' data-card style='touch-action:pan-y'><div class='fh'><div><h3 style='font-size:clamp(1.7rem,6vw,2.8rem)'>${esc(v.en)}</h3><small>${esc([...v.es].join(' / '))} · ${v.type} · ${LEVEL_NAME[v.level]}</small></div></div><div class='fbody'><p class='mut'>Ficha ${i+1} de ${deck.length}</p><div class='row'>${Object.entries(labels).map(([k,l])=>`<div class='ex'><small>${l}</small><strong>${esc(v.f[k])}</strong></div>`).join('')}</div><p>${esc(note(v))}</p></div></article><p class='mut'>Desliza a la izquierda para avanzar o a la derecha para volver.</p><div class='row'><button class='sec' data-prev ${i===0?'disabled':''}>Anterior</button><button data-next ${i+1===deck.length?'disabled':''}>Siguiente</button><button class='sec' data-quiz>Mini prueba (${seen.size} vistas)</button><button class='sec' data-home>Cambiar mazo</button></div>`;
    const c=body.querySelector('[data-card]'); let x,y,p;
    const step=d=>{if(deck[i+d]){i+=d;card();}};
    c.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return; x=e.clientX;y=e.clientY;p=e.pointerId;c.setPointerCapture(p);};
    c.onpointercancel=()=>{p=undefined;};
    c.onpointerup=e=>{if(e.pointerId!==p)return;p=undefined;const dx=e.clientX-x;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.clientY-y)*1.5)step(dx<0?1:-1);};
    body.querySelector('[data-prev]').onclick=()=>step(-1); body.querySelector('[data-next]').onclick=()=>step(1);
    body.querySelector('[data-home]').onclick=home;
    body.querySelector('[data-quiz]').onclick=()=>{quiz=shuffle([...seen].map(j=>deck[j])).slice(0,10);q=0;correct=0;question();};
  }
  function question(){
    if(q===quiz.length){void flush();body.innerHTML=`<div class='card'><h3>Mini prueba terminada</h3><p>${correct} de ${quiz.length} correctas.</p><button data-home>Preparar otro mazo</button></div>`;body.querySelector('[data-home]').onclick=home;return;}
    const v=quiz[q], kind=['past','part','type'][q%3], classification=kind==='type';
    const label=classification?'¿Qué tipo de verbo es?':`Escribe ${kind==='past'?'el pasado':'el participio'}.`;
    body.innerHTML=`<form class='card'><p class='mut'>Pregunta ${q+1} de ${quiz.length}</p><h3>${esc(v.en)}</h3><label for='vbAnswer'>${label}</label>${classification?`<select id='vbAnswer' required><option value=''>Elige</option><option>Regular</option><option>Irregular</option><option>Variantes</option></select>`:`<input id='vbAnswer' required autocomplete='off' autocapitalize='off'>`}<p class='msg' role='status'></p><button type='submit'>Comprobar</button> <button type='button' data-next hidden>Siguiente</button></form>`;
    const form=body.querySelector('form'), input=body.querySelector('#vbAnswer'), next=form.querySelector('[data-next]');
    form.onsubmit=e=>{e.preventDefault();if(input.disabled||!input.value.trim())return;
      const expected=classification?v.type:v.f[kind], norm=s=>s.trim().toLowerCase().replace(/\s+/g,' '), good=expected.split('/').some(s=>norm(s)===norm(input.value));
      input.disabled=true; form.querySelector('[type=submit]').disabled=true;
      if(good) correct++; track(good,{topic:'Verbos_'+kind});
      form.querySelector('.msg').textContent=(good?'¡Correcto!':'Respuesta: '+expected+'.')+' '+note(v);
      next.hidden=false; next.focus();
    };
    next.onclick=()=>{q++;question();};
  }
  view.querySelector('[data-back]').onclick=()=>{void flush();screen('sMenu');};
  btn.onclick=()=>{home();screen('sVerbs');};
}
