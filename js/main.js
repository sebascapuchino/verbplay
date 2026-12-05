// Punto de entrada: conecta los módulos de interfaz y arranca la app.
import {loadWords} from './core/words.js';
import {bindModalClose} from './ui/nav.js';
import {initMenu} from './ui/menu.js';
import {initDictionary} from './ui/dictionary.js';
import {initGrammar} from './ui/grammar-view.js';
import {initAddWord} from './ui/add-word.js';
import {initReport} from './ui/report.js';
import {initLogin} from './ui/login.js';
import {initAdmin} from './admin/admin.js';

bindModalClose();
initMenu();
initDictionary();
initGrammar();
initAddWord();
initReport();
initAdmin();
loadWords().then(initLogin);
