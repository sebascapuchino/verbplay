import {closeModal} from './core/utils.js';
import {loadWords} from './core/words.js';
import {initStats} from './core/stats.js';
import {initTheme} from './ui/theme.js';
import {initAccount} from './ui/account.js';
import {initMenu} from './ui/menu.js';
import {initDictionary} from './ui/dictionary.js';
import {initGrammar} from './ui/grammar-view.js';
import {initTips} from './ui/tips-view.js';
import {initAddWord} from './ui/add-word.js';
import {initReport} from './ui/report.js';
import {initLogin} from './ui/login.js';
import {initVerbs} from './ui/verbs.js';

document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeModal(b.dataset.close));
initTheme(); initAccount(); initStats();
initMenu(); initDictionary(); initGrammar(); initTips(); initAddWord(); initReport(); initVerbs();
loadWords().then(initLogin);
import('./admin/gate.js').then(m => m.initGate()).catch(() => console.info('Panel admin no disponible todavía.'));
