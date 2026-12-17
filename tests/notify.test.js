// 「そろそろ○○へ」の乗り場の種類（電車は駅・バスは乗り場・飛行機は空港。電車が飛行機と読まれても駅なら駅）
const loadTs = (p, ts, fs) => { const cache = {}; const go = (file) => { if (cache[file]) return cache[file].exports; const m = { exports: {} }; cache[file] = m; const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: 1, target: 7 } }).outputText; new Function('require', 'module', 'exports', js)((x) => (x.startsWith('.') ? go(require('path').resolve(require('path').dirname(file), x) + (fs.existsSync(require('path').resolve(require('path').dirname(file), x) + '.ts') ? '.ts' : '.tsx')) : new Proxy({}, { get: () => () => ({}) })), m, m.exports); return m.exports; }; return go(p); };
const assert = require('assert');
const N = loadTs(__dirname + '/../src/notify.ts', require('../node_modules/typescript'), require('fs'));
const cases = [
  [{ type: 'flight', from: 'HND' }, 'airport'], [{ type: 'flight', from: '羽田空港' }, 'airport'], [{ type: 'flight' }, 'airport'],
  [{ type: 'flight', from: 'London St Pancras Station' }, 'station'], [{ type: 'flight', from: '東京駅' }, 'station'],
  [{ type: 'flight', from: 'Heathrow Airport' }, 'airport'], [{ type: 'train', from: 'Heathrow Terminal 2 & 3 Station' }, 'station'],
  [{ type: 'train', from: '新大阪' }, 'station'], [{ type: 'bus', from: 'Victoria Coach Station' }, 'stop'],
];
let ok = 0; for (const [b, want] of cases) { assert.strictEqual(N.leaveKind(b), want, JSON.stringify(b)); ok++; }
console.log(`${ok}/${cases.length}`);
