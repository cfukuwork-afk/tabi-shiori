// AIで作った旅程の読み取り：「4日目｜2027年1月3日（日）」の日付を使う・年をまたぐ旅・区切り線・「10:00 Park」
const loadTs = (p, ts, fs) => { const cache = {}; const go = (file) => { if (cache[file]) return cache[file].exports; const m = { exports: {} }; cache[file] = m; const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: 1, target: 7 } }).outputText; new Function('require', 'module', 'exports', js)((x) => (x.startsWith('.') ? go(require('path').resolve(require('path').dirname(file), x) + (fs.existsSync(require('path').resolve(require('path').dirname(file), x) + '.ts') ? '.ts' : '.tsx')) : new Proxy({}, { get: () => () => ({}) })), m, m.exports); return m.exports; }; return go(p); };
const assert = require('assert');
const ts = require('../node_modules/typescript'), fs = require('fs');
const I = loadTs(__dirname + '/../src/itinerary.ts', ts, fs), A = loadTs(__dirname + '/../src/aiTemplate.ts', ts, fs);
const sum = (r) => r.map((x) => `${x.day}|${x.date}|${x.time}${x.endTime ? '-' + x.endTime : ''}|${x.title}${x.memo ? '|' + x.memo : ''}`);
let ok = 0;
const eq = (a, b, name) => { assert.deepStrictEqual(a, b, name); ok++; };
eq(sum(I.parseItinerary('━━━━━━━━\n1日目｜2027年1月1日（金）\n━━━━━━━━\n09:00 美術館\n19:00 夕食\n━━━━━━━━\n2日目｜1月2日（土）\n━━━━━━━━\n10:00 Park', '2026-12-20')),
  ['1|2027-01-01|09:00|美術館', '1|2027-01-01|19:00|夕食', '2|2027-01-02|10:00|Park'], '日目の日付・区切り線・Park');
eq(sum(I.parseItinerary('12月30日\n09:00 美術館\n1月2日\n10:00 公園', '2026-12-30')), ['1|2026-12-30|09:00|美術館', '2|2027-01-02|10:00|公園'], '年をまたぐ旅');
eq(sum(I.parseItinerary('Day 1\n9am Louvre\n2 p.m. Orsay\n10:00 Park\n7pm Dinner', '2027-01-01')), ['1|2027-01-01|09:00|Louvre', '1|2027-01-01|14:00|Orsay', '1|2027-01-01|10:00|Park', '1|2027-01-01|19:00|Dinner'], '午前午後');
eq(sum(I.parseItinerary('Day 1\n9:45 Pike Place Market\n9：45 Pantheon\n9:45 - Piazza Navona\n9時45分 Pホテル\n9:45 Am Markt\n9:45 PM Night tour\n9:45pm Bar\n9:45 a.m. Pub', '2027-01-01')),
  ['1|2027-01-01|09:45|Pike Place Market', '1|2027-01-01|09:45|Pantheon', '1|2027-01-01|09:45|Piazza Navona', '1|2027-01-01|09:45|Pホテル', '1|2027-01-01|09:45|Am Markt', '1|2027-01-01|21:45|Night tour', '1|2027-01-01|21:45|Bar', '1|2027-01-01|09:45|Pub'], 'P で始まる名前を午後と読まない');
for (const l of ['ja', 'en', 'ko', 'zh-Hans', 'zh-Hant', 'es', 'fr', 'de', 'it', 'pt']) {
  const r = I.parseItinerary(A.aiTemplate(l, '2026-12-31'), '2026-12-20');
  eq(r.map((x) => `${x.date} ${x.time}${x.endTime ? '-' + x.endTime : ''}`), ['2026-12-31 09:00', '2026-12-31 10:00', '2026-12-31 12:00', '2026-12-31 15:00-17:00', '2026-12-31 19:00', '2027-01-01 08:30', '2027-01-01 10:00', '2027-01-01 13:00'], '頼む文の例 ' + l);
}
console.log(`${ok}/${ok}`);
