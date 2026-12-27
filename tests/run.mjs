import {cases} from './cases.js';

let failed = 0;
for (const [name, fn] of cases) {
  try { fn(); console.log('✔', name); }
  catch (e) { failed++; console.log('✘', name, '\n   ', e.message); }
}
console.log(`\n${cases.length - failed} de ${cases.length} pruebas correctas`);
process.exit(failed ? 1 : 0);
