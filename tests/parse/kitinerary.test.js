// 実データでの採点：git clone --depth 1 https://github.com/KDE/kitinerary.git /tmp/kit のあと node tests/parse/kitinerary.test.js /tmp/kit/autotests
// （必要なもの：app-server を /home/claude/app-server に、pdftotext）
const loadTs = (p, ts, fs) => { const cache = {}; const go = (file) => { if (cache[file]) return cache[file].exports; const m = { exports: {} }; cache[file] = m; const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: 1, target: 7 } }).outputText; new Function('require', 'module', 'exports', js)((x) => (x.startsWith('.') ? go(require('path').resolve(require('path').dirname(file), x) + '.ts') : {}), m, m.exports); return m.exports; }; return go(p); };
// KItinerary の実データ（匿名化済み）で Tripfold の読み取りを採点する
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ts = require('/home/claude/tabi-shiori/node_modules/typescript');
const js = ts.transpileModule(fs.readFileSync('/home/claude/tabi-shiori/src/parse.ts', 'utf8'), { compilerOptions: { module: 1, target: 7 } }).outputText;
const M = { exports: {} }; M.exports = loadTs('/home/claude/tabi-shiori/src/parse.ts', ts, fs);
const mail = require('/home/claude/app-server/apps/tripfold/mail.js');
const ROOT = process.argv[2] || '/tmp/kit/autotests';
const htmlText = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|li|h\d|table|td|th)>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n');
function textOf(f) {
  if (f.endsWith('.eml')) { const m = mail.parseMessage(fs.readFileSync(f)); return (m.subject ? m.subject + '\n' : '') + m.text + (m.schema ? '\n\n<<<SCHEMA\n' + m.schema + '\nSCHEMA>>>' : ''); }
  if (f.endsWith('.pdf')) return cp.execFileSync('pdftotext', [f, '-'], { encoding: 'utf8' });
  const t = fs.readFileSync(f, 'utf8');
  if (!f.endsWith('.html')) return t; const ld = mail.ldJson(t); return mail.htmlText(t) + (ld ? `\n\n<<<SCHEMA\n${ld}\nSCHEMA>>>` : '');
}
const TYPE = { FlightReservation: 'flight', TrainReservation: 'train', BusReservation: 'bus', LodgingReservation: 'hotel', FoodEstablishmentReservation: 'food', EventReservation: 'ticket', RentalCarReservation: 'car' };
const d = (x) => (typeof x === 'string' ? x : x?.['@value']) ?? '';
function want(r) {
  const f = r.reservationFor || {};
  const st = d(f.departureTime || r.checkinTime || f.startDate || r.pickupTime).replace(/^(\d{2})-(\d{2})-(\d{4})/, '$3-$2-$1');
  const en = d(f.arrivalTime || r.checkoutTime || f.endDate || r.dropoffTime);
  const o = { type: TYPE[r['@type']] || r['@type'], start: st.slice(0, 10), startTime: st.slice(11, 16) || undefined, code: r.reservationNumber };
  if (o.type === 'hotel') ((o.title = f.name), (o.end = en.slice(0, 10)));
  if (o.type === 'flight') ((o.flight = `${f.airline?.iataCode || ''}${+f.flightNumber || ''}`), (o.from = f.departureAirport?.iataCode), (o.to = f.arrivalAirport?.iataCode));
  if (o.type === 'train' || o.type === 'bus') ((o.from = f.departureStation?.name || f.departureBusStop?.name), (o.to = f.arrivalStation?.name || f.arrivalBusStop?.name));
  return o;
}
const norm = (s) => String(s ?? '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const results = [];
function walk(dir) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p); else if (/\.(txt|html|eml|pdf)$/.test(p) && (fs.existsSync(p + '.json') || (/structureddata/.test(p) && fs.existsSync(p.replace(/\.html$/, '.json')))) && !/(ticket-barcode|_ticket\.txt)/.test(p)) results.push(p); } }
walk(ROOT + '/extractordata'); walk(ROOT + '/structureddata');
let tot = { n: 0, ok: 0 }, perField = {};
const report = [];
for (const f of results.sort()) {
  let exp = JSON.parse(fs.readFileSync(fs.existsSync(f + '.json') ? f + '.json' : f.replace(/\.html$/, '.json'), 'utf8')); exp = (Array.isArray(exp) ? exp : [exp]).filter((x) => /Reservation$/.test(x['@type'])).map(want);
  if (!exp.length) continue;
  // 同じ便・列車の乗客違い（重複）はまとめる
  exp = exp.filter((x, i) => exp.findIndex((y) => y.start === x.start && y.startTime === x.startTime && y.from === x.from) === i);
  let got = [];
  try { got = M.exports.parseBookings(textOf(f), new Date('2017-01-01T12:00:00')); } catch (e) { got = [{ error: String(e) }]; }
  const bad = [];
  exp.forEach((w, i) => {
    const g = got.find((x) => x.start === w.start && (!w.startTime || !x.startTime || x.startTime === w.startTime)) || got[i] || {};
    const chk = (k, ok) => { perField[k] ??= { n: 0, ok: 0 }; perField[k].n++; tot.n++; if (ok) (perField[k].ok++, tot.ok++); else bad.push(`#${i + 1} ${k}: got ${JSON.stringify(k === 'flight' ? g.title : g[k])} want ${JSON.stringify(w[k])}`); };
    chk('type', g.type === w.type);
    if (w.start) chk('start', g.start === w.start);
    if (w.startTime) chk('startTime', g.startTime === w.startTime);
    if (w.end) chk('end', g.end === w.end);
    if (w.flight) chk('flight', norm(g.title) === norm(w.flight) || norm(g.title).replace(/^([a-z0-9]{2})0+/, '$1') === norm(w.flight));
    if (w.from) chk('from', !!g.from && (norm(g.from).includes(norm(w.from)) || norm(w.from).includes(norm(g.from))));
    if (w.to) chk('to', !!g.to && (norm(g.to).includes(norm(w.to)) || norm(w.to).includes(norm(g.to))));
    if (w.title) chk('title', !!g.title && (norm(g.title).includes(norm(w.title)) || norm(w.title).includes(norm(g.title))));
    if (w.code) chk('code', !!g.code && norm(g.code) === norm(w.code));
  });
  const cnt = got.length === exp.length; perField.count ??= { n: 0, ok: 0 }; perField.count.n++; if (cnt) perField.count.ok++; else bad.unshift(`件数: got ${got.length} want ${exp.length}`);
  report.push({ f: path.relative(ROOT, f), exp: exp.length, bad });
}
for (const r of report) console.log((r.bad.length ? '✗ ' : '✓ ') + r.f + ` (${r.exp})` + (r.bad.length ? '\n    ' + r.bad.slice(0, 8).join('\n    ') : ''));
console.log('\n項目ごと:', Object.entries(perField).map(([k, v]) => `${k} ${v.ok}/${v.n}`).join(' | '));
console.log(`合計 ${tot.ok}/${tot.n}`);
