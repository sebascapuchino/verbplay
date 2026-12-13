import {$, norm, toast} from '../core/utils.js';
import {auth, signOut} from '../core/firebase.js';
import {load, openReports} from './store.js';
import {csv} from './table.js';
import {initEditor} from './editor.js';
import * as users from './tabs/users.js';
import * as analytics from './tabs/analytics.js';
import * as words from './tabs/words.js';
import * as reports from './tabs/reports.js';
import * as areas from './tabs/areas.js';
import * as forms from './tabs/forms.js';
import * as grammar from './tabs/grammar.js';
import * as settings from './tabs/settings.js';

// Panel de administración. Para añadir una pestaña: crea js/admin/tabs/<nombre>.js (render, y opcionalmente rows y filename),
// agrega su botón en index.html y regístrala en TABS y BTN.
const TABS = {u: users, n: analytics, w: words, r: reports, a: areas, f: forms, g: grammar, s: settings};
const BTN = {u: 'tabU', n: 'tabN', w: 'tabW', r: 'tabR', a: 'tabA', f: 'tabF', g: 'tabG', s: 'tabS'};
let tab = 'u', ready = false;

export async function refresh() {
  try { await load(); } catch (e) { toast('Error al cargar datos: ' + (e.code || e.message)); }
  render();
}

function render() {
  Object.entries(BTN).forEach(([k, id]) => { $('#' + id).className = k === tab ? '' : 'sec'; });
  $('#tabR').textContent = 'Errores' + (openReports() ? ` (${openReports()})` : '');
  const mod = TABS[tab];
  $('#adCsv').style.display = mod.rows ? '' : 'none';
  mod.render($('#adBody'), norm($('#adSearch').value), refresh);
}

function init() {
  initEditor();
  Object.entries(BTN).forEach(([k, id]) => { $('#' + id).onclick = () => { tab = k; render(); }; });
  $('#adSearch').oninput = render;
  $('#adRefresh').onclick = refresh;
  $('#adOut').onclick = async () => { $('#admin').classList.remove('on'); try { await signOut(auth); } catch (e) { console.warn(e); } };
  $('#adCsv').onclick = () => {
    const mod = TABS[tab]; if (!mod.rows) return;
    const r = mod.rows(norm($('#adSearch').value)); if (!r.length) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv(r)], {type: 'text/csv'})); a.download = mod.filename + '.csv'; a.click();
  };
}

export async function openAdmin() {
  if (!ready) { init(); ready = true; }
  $('#admin').classList.add('on');
  await refresh();
}
