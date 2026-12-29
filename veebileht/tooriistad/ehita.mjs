/* Teeb valmis HTML-lehed: node veebileht/tooriistad/ehita.mjs
   Käivita alati pärast ehita.js, sonad.js, leht.css või mõne skripti muutmist. */
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const K = join(dirname(fileURLToPath(import.meta.url)), '..'), loe = f => readFileSync(join(K, f), 'utf8');
globalThis.window = globalThis;
for (const f of ['andmed.js', 'sonad.js', 'ehita.js']) (0, eval)(loe(f));
const A = globalThis.ANDMED;
/* kujunduse failide räsi aadressis: muutunud stiil jõuab külastajani kohe, mitte vahemälu aegudes */
A.kujundus = createHash('sha1').update(['leht.css', 'leht.js', 'ava.js', 'uhine.js', 'sonad.js'].map(loe).join('')).digest('hex').slice(0, 8);
writeFileSync(join(K, 'andmed.js'), 'window.ANDMED = ' + JSON.stringify(A, null, 1) + ';\n');
const failid = globalThis.Ehita(A);
for (const d of ['pilt', 'lood', 'en']) rmSync(join(K, d), { recursive: true, force: true });
if (existsSync(join(K, 'sitemap.xml'))) rmSync(join(K, 'sitemap.xml'));
for (const [f, sisu] of Object.entries(failid)) { mkdirSync(dirname(join(K, f)), { recursive: true }); writeFileSync(join(K, f), sisu); }
console.log(`${Object.keys(failid).length} faili, kujundus ${A.kujundus}`);
