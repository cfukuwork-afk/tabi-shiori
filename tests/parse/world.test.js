// 世界の予約メールの「書き方の型」ごとの回帰テスト（本文はすべて架空。実在のメールは入れない）
const loadTs = (p, ts, fs) => { const cache = {}; const go = (file) => { if (cache[file]) return cache[file].exports; const m = { exports: {} }; cache[file] = m; const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: 1, target: 7 } }).outputText; new Function('require', 'module', 'exports', js)((x) => (x.startsWith('.') ? go(require('path').resolve(require('path').dirname(file), x) + '.ts') : {}), m, m.exports); return m.exports; }; return go(p); };
const ts = require('../../node_modules/typescript');
const fs = require('fs');
const P = loadTs(__dirname + '/../../src/parse.ts', ts, fs);
const today = new Date('2026-01-10T12:00:00');

const cases = [
  {
    name: '航空会社名＋便番号・列がくっついた日付（DELTA 670 / 08MARDEPARTARRIVE）',
    text: 'Your Flight Receipt\nConfirmation Number\nQWERTY\n Issue Date: 20FEB26\n Sun, 08MARDEPARTARRIVE\n DELTA 670\n\n NYC-KENNEDY\n\n 05:25PM\n\n SAN FRANCISCO\n\n 09:00PM\nOR 3,500 miles\nIf your flight is cancelled you may be entitled to compensation.',
    want: [{ type: 'flight', title: 'DL 670', start: '2026-03-08', startTime: '17:25', from: 'JFK', to: 'SFO', code: 'QWERTY', cancelled: undefined }],
  },
  {
    name: '便名の上に出発空港がある表・乗り継ぎ4便',
    text: 'Confirmation code:\nABCXYZ\nTuesday, May 14, 2026\nIAH\nHouston George Bush\n11:44 AM\nAA 1636\nORD\nChicago O\'Hare\n2:20 PM\nORD\nChicago O\'Hare\n3:04 PM\nAA 3469\nCMI\nChampaign\n3:59 PM\nSaturday, May 18, 2026\nCMI\nChampaign\n11:26 AM\nAA 6032\nORD\nChicago O\'Hare\n12:30 PM\nORD\nChicago O\'Hare\n1:42 PM\nAA 2639\nSFO\nSan Francisco\n4:27 PM\nTotal $488.20',
    want: [
      { title: 'AA 1636', start: '2026-05-14', startTime: '11:44', from: 'IAH', to: 'ORD' },
      { title: 'AA 3469', start: '2026-05-14', startTime: '15:04', from: 'ORD', to: 'CMI' },
      { title: 'AA 6032', start: '2026-05-18', startTime: '11:26', from: 'CMI', to: 'ORD' },
      { title: 'AA 2639', start: '2026-05-18', startTime: '13:42', from: 'ORD', to: 'SFO' },
    ],
  },
  {
    name: '航空会社コードなし「Flight # 114」往復・電話番号の文字を空港にしない',
    text: 'Confirmation # 4ABC9Z\nConfirmation date: 09/06/2026\nFlight 1:\nFriday, 09/30/2026\nFLIGHT\n# 114\nDEPARTS\nOAK 03:00PM\nOakland\nARRIVES\nLAS 04:30PM\nLas Vegas\nFlight 2:\nSunday, 10/02/2026\nFLIGHT\n# 1834\nDEPARTS\nLAS 09:45AM\nLas Vegas\nARRIVES\nOAK 11:15AM\nOakland\nSouthwest Airlines\n1-800-I-FLY-SWA',
    want: [
      { title: 'WN 114', start: '2026-09-30', startTime: '15:00', from: 'OAK', to: 'LAS' },
      { title: 'WN 1834', start: '2026-10-02', startTime: '09:45', from: 'LAS', to: 'OAK' },
    ],
  },
  {
    name: 'ホテル：受付日より「Check-in」の下の日付',
    text: 'This is your receipt\n   May 30, 2026\nSample Hotel Chicago\n12 Example Avenue\nCheck-in\nWednesday, July 12, 2026\nCheck-out\nThursday, July 13, 2026\nAmount paid on May 30, 2026\nBooking.com',
    want: [{ type: 'hotel', start: '2026-07-12', end: '2026-07-13' }],
  },
  {
    name: '「無料キャンセル期限」は取消ではない（独・仏）／レンタカー（独）',
    text: 'Vielen Dank für Ihre Mietwagen-Buchung.\nStornierung bis 28.11.2026 kostenlos.\nBuchungsnummer: MW90417\nAbholung: 05.12.2026 10:30 Uhr\nRückgabe: 09.12.2026 16:00 Uhr',
    want: [{ type: 'car', start: '2026-12-05', end: '2026-12-09', code: 'MW90417', cancelled: undefined }],
  },
  {
    name: 'フランスの列車（Gare de départ ラベル・無料キャンセル）',
    text: 'Merci pour votre réservation de train.\nAnnulation gratuite jusqu\'au 10 novembre 2026.\nNuméro de réservation\t: RX90412\nGare de départ\t: Paris Gare de Lyon\nDate et heure de départ\t: 21 novembre 2026 à 09h12\nGare d\'arrivée\t: Lyon Part-Dieu',
    want: [{ type: 'train', start: '2026-11-21', from: 'Paris Gare de Lyon', to: 'Lyon Part-Dieu', code: 'RX90412', cancelled: undefined }],
  },
  {
    name: '日本語の「15時」',
    text: 'ホテル名: テスト温泉ホテル\nチェックイン: 2026年11月21日 15時\nチェックアウト: 2026年11月23日 10:00\n予約番号: JP48213',
    want: [{ type: 'hotel', start: '2026-11-21', startTime: '15:00', end: '2026-11-23' }],
  },
  {
    name: 'ブラジル（ポルトガル語・日/月/年・Voo 4849）',
    text: 'Azul Linhas Aereas\nSeu código de reserva é:\n TQJWFX\n Voo para\n VCP\n São Paulo, Viracopos-Campinas\n 02/03/2026 - 13:20\n Voo 4849\n FLN\n Florianopolis\n 02/03/2026 - 14:35\n Total R$ 713,94',
    want: [{ type: 'flight', title: 'AD 4849', start: '2026-03-02', startTime: '13:20', from: 'VCP', to: 'FLN', code: 'TQJWFX' }],
  },
  {
    name: '旅行会社のまとめ（飛行機・ホテル・レンタカー）',
    text: 'Confirmation: TRIP12345\nFlight: AA42, JFK -> LAX\n2026-09-15 08:30\nHotel: Sample Beach Hotel\nCheck-in: 2026-09-15\nCheck-out: 2026-09-18\nCar rental:\nPickup: LAX Airport\n2026-09-15 14:00\n2026-09-18 10:00',
    want: [{ type: 'flight', title: 'AA 42', from: 'JFK', to: 'LAX' }, { type: 'hotel', start: '2026-09-15', end: '2026-09-18' }, { type: 'car', start: '2026-09-15' }],
  },
  {
    name: 'クルーズ（スペイン語）',
    text: 'Gracias por reservar su crucero.\nCancelación sin cargo hasta el 30 de agosto de 2026.\nCódigo de reserva: NE553208\nNombre del barco: Estrella del Mar\nPuerto de embarque: Lisboa (LIS)\nFecha de embarque: 21 de noviembre de 2026',
    want: [{ type: 'other', title: 'Estrella del Mar', start: '2026-11-21', cancelled: undefined }],
  },
  {
    name: '文の中の「from Boston to Denver」',
    text: 'Flight EX 202 from Boston to Denver leaves on 2 January 2027 at 7:15 am.\nConfirmation code: ZZ9Y8X',
    want: [{ title: 'EX 202', from: 'BOS', to: 'DEN', start: '2027-01-02' }],
  },
];

let ok = 0, n = 0;
for (const c of cases) {
  const r = P.parseBookings(c.text, today);
  const bad = [];
  if (r.length !== c.want.length) bad.push(`count ${r.length} want ${c.want.length}: ${JSON.stringify(r.map((x) => [x.type, x.title]))}`);
  c.want.forEach((w, i) => { for (const k of Object.keys(w)) { n++; if ((r[i]?.[k] ?? undefined) === w[k]) ok++; else bad.push(`#${i + 1} ${k}: got ${JSON.stringify(r[i]?.[k])} want ${JSON.stringify(w[k])}`); } });
  console.log((bad.length ? '✗ ' : '✓ ') + c.name + (bad.length ? '\n    ' + bad.join('\n    ') : ''));
}
console.log(`\n${ok}/${n}`);
