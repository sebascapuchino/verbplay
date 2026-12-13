import {closeModal} from './core/utils.js';
import {loadWords} from './core/words.js';
import {initStats} from './core/stats.js';
import {initTheme} from './ui/theme.js';
import {initMenu} from './ui/menu.js';
import {initDictionary} from './ui/dictionary.js';
import {initGrammar} from './ui/grammar-view.js';
import {initTips} from './ui/tips-view.js';
import {initAddWord} from './ui/add-word.js';
import {initReport} from './ui/report.js';
import {initLogin} from './ui/login.js';

// Punto de entrada: conecta cada pantalla y carga las palabras.
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeModal(b.dataset.close));
initTheme(); initStats();
initMenu(); initDictionary(); initGrammar(); initTips(); initAddWord(); initReport();
loadWords().then(initLogin);

// El panel admin (acceso secreto con 5 clics en el logo) se carga aparte y solo si existe.
import('./admin/gate.js').then(m => m.initGate()).catch(() => console.info('Panel admin no disponible todavía.'));
