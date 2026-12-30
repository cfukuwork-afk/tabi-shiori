// MET Norway の予報を日ごとにまとめる（その場所の日付・最高最低・昼ごろの天気・降水確率）
const loadTs = (p, ts, fs) => { const cache = {}; const go = (file) => { if (cache[file]) return cache[file].exports; const m = { exports: {} }; cache[file] = m; const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: 1, target: 7 } }).outputText; new Function('require', 'module', 'exports', js)((x) => (x.startsWith('.') ? go(require('path').resolve(require('path').dirname(file), x) + (fs.existsSync(require('path').resolve(require('path').dirname(file), x) + '.ts') ? '.ts' : '.tsx')) : new Proxy({}, { get: () => () => ({}) })), m, m.exports); return m.exports; }; return go(p); };
const assert = require('assert');
const W = loadTs(__dirname + '/../src/weather.ts', require('../node_modules/typescript'), require('fs'));
const ts = (time, temp, sym1, sym6, p6, mx, mn) => ({ time, data: { instant: { details: { air_temperature: temp } }, ...(sym1 ? { next_1_hours: { summary: { symbol_code: sym1 } } } : {}), ...(sym6 ? { next_6_hours: { summary: { symbol_code: sym6 }, details: { probability_of_precipitation: p6, air_temperature_max: mx, air_temperature_min: mn } } } : {}) } });
// 東京（UTC+9）：UTC 15:00 は次の日の0時
const j = { properties: { timeseries: [
  ts('2027-01-01T15:00:00Z', 3.2, 'clearsky_night'),   // 1/2 0時
  ts('2027-01-01T21:00:00Z', 2.1, 'fair_day'),         // 1/2 6時
  ts('2027-01-02T03:00:00Z', 9.6, 'rainshowers_day'),  // 1/2 12時 → この日の天気
  ts('2027-01-02T06:00:00Z', 8.4, 'cloudy'),
  ts('2027-01-02T15:00:00Z', 4.0, null, 'partlycloudy_day', 10, 11.2, 3.5), // 1/3 0時（6時間）
  ts('2027-01-02T21:00:00Z', 5.0, null, 'heavysnow', 80, 6.0, 1.0),         // 1/3 6時（6〜12時 → 昼に近い）
] } };
const d = W.metDaily(j, 'Asia/Tokyo', 139.7);
assert.deepStrictEqual(Object.keys(d), ['2027-01-02', '2027-01-03']);
assert.deepStrictEqual(d['2027-01-02'], { code: 61, max: 10, min: 2, rain: undefined });
assert.deepStrictEqual(d['2027-01-03'], { code: 71, max: 11, min: 1, rain: 80 });
// タイムゾーンが分からないときは経度から（東経139.7 → +9時間）
assert.deepStrictEqual(Object.keys(W.metDaily(j, undefined, 139.7)), ['2027-01-02', '2027-01-03']);
console.log('5/5');
