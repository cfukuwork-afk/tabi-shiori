const loadTs = (p, ts, fs) => { const cache = {}; const go = (file) => { if (cache[file]) return cache[file].exports; const m = { exports: {} }; cache[file] = m; const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: 1, target: 7 } }).outputText; new Function('require', 'module', 'exports', js)((x) => (x.startsWith('.') ? go(require('path').resolve(require('path').dirname(file), x) + '.ts') : {}), m, m.exports); return m.exports; }; return go(p); };
// parse.ts をその場で JS にして、試験用メールで確かめる
const ts = require('../../node_modules/typescript');
const fs = require('fs'); const path = require('path');
const src = fs.readFileSync(__dirname + '/../../src/parse.ts', 'utf8');
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const m = { exports: {} }; new Function('require', 'module', 'exports', js)((x) => ({}), m, m.exports);
const { parseBooking } = m.exports;
const cases = require('./cases.js');
let ok = 0, n = 0; const today = new Date('2026-12-05T12:00:00');
for (const c of cases) {
  const r = parseBooking(c.text, today);
  const bad = [];
  for (const k of Object.keys(c.want)) { n++; if ((r[k] ?? '') === c.want[k]) ok++; else bad.push(`${k}: got ${JSON.stringify(r[k])} want ${JSON.stringify(c.want[k])}`); }
  console.log((bad.length ? '✗ ' : '✓ ') + c.name + (bad.length ? '\n    ' + bad.join('\n    ') : ''));
}
console.log(`\n${ok}/${n} fields correct`);
