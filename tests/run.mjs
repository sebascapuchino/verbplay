import {cases as a} from './cases.js';
import {cases as b} from './mastery-cases.js';

const cases = [...a, ...b];
let failed = 0;
for (const [name, fn] of cases) {
  try { await fn(); console.log('✔', name); }
  catch (e) { failed++; console.log('✘', name, '\n   ', e.message); }
}
console.log(`\n${cases.length - failed} de ${cases.length} pruebas correctas`);
process.exit(failed ? 1 : 0);
