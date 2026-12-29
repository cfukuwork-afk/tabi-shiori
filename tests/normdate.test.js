// 手で打った日付：年がなくても読める（1/5・1月5日など）。年は今日から30日より前なら来年
const loadTs = (p, ts, fs) => { const cache = {}; const go = (file) => { if (cache[file]) return cache[file].exports; const m = { exports: {} }; cache[file] = m; const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: 1, target: 7 } }).outputText; new Function('require', 'module', 'exports', js)((x) => (x.startsWith('.') ? go(require('path').resolve(require('path').dirname(file), x) + (fs.existsSync(require('path').resolve(require('path').dirname(file), x) + '.ts') ? '.ts' : '.tsx')) : new Proxy({}, { get: () => () => ({}) })), m, m.exports); return m.exports; }; return go(p); };
const assert = require('assert');
const D = loadTs(__dirname + '/../src/data.ts', require('../node_modules/typescript'), require('fs'));
const today = new Date(2026, 11, 29); // 2026-12-29
const cases = [
  ['2027-01-05', {}, '2027-01-05'], ['2027/1/5', {}, '2027-01-05'], ['2027年1月5日', {}, '2027-01-05'], ['２０２７－０１－０５', {}, '2027-01-05'],
  ['1/5', {}, '2027-01-05'], ['1-5', {}, '2027-01-05'], ['1.5', {}, '2027-01-05'], ['1月5日', {}, '2027-01-05'], ['１月５日', {}, '2027-01-05'], ['1月5', {}, '2027-01-05'],
  ['12/31', {}, '2026-12-31'], ['12/10', {}, '2026-12-10'], ['11/20', {}, '2027-11-20'],
  ['5/1', { dmy: true }, '2027-01-05'], ['25/1', {}, '2027-01-25'], ['1/25', { dmy: true }, '2027-01-25'],
  ['2/29', {}, undefined], ['13/13', {}, undefined], ['2027-02-30', {}, undefined], ['abc', {}, undefined], ['', {}, undefined], ['1/', {}, undefined],
];
let ok = 0; for (const [s, o, want] of cases) { assert.strictEqual(D.normDate(s, { today, ...o }), want, s + ' ' + JSON.stringify(o)); ok++; }
console.log(`${ok}/${cases.length}`);
