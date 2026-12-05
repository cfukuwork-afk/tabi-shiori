const ts = require('../../node_modules/typescript');
const fs = require('fs');
const js = ts.transpileModule(fs.readFileSync(__dirname + '/../../src/parse.ts','utf8'), { compilerOptions: { module: 1, target: 7 } }).outputText;
const m = { exports: {} }; new Function('require','module','exports', js)(() => ({}), m, m.exports);
const today = new Date('2026-12-05T12:00:00'); let ok=0,n=0;
for (const c of require('./flights.js')) {
  const r = m.exports.parseBookings(c.text, today); const bad=[];
  if (r.length !== c.want.length) bad.push(`count ${r.length} want ${c.want.length}: ${JSON.stringify(r.map(x=>x.title))}`);
  c.want.forEach((w,i)=>{for(const k of Object.keys(w)){n++; if((r[i]?.[k]??'')===w[k]) ok++; else bad.push(`#${i+1} ${k}: got ${JSON.stringify(r[i]?.[k])} want ${JSON.stringify(w[k])}`);}});
  console.log((bad.length?'✗ ':'✓ ')+c.name+(bad.length?'\n    '+bad.join('\n    '):''));
}
console.log(`\n${ok}/${n}`);
