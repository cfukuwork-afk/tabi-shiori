// 割り勘・換算・シェンゲン90/180日の計算のテスト（node tests/money.test.js）
const path = require('path');
const fs = require('fs');
const ts = require('../node_modules/typescript');
const assert = require('assert');
const loadTs = (p) => {
  const cache = {};
  const go = (file) => {
    if (cache[file]) return cache[file].exports;
    const m = { exports: {} };
    cache[file] = m;
    const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: 1, target: 7 } }).outputText;
    const req = (x) => {
      if (!x.startsWith('.')) return new Proxy({}, { get: () => () => ({}) });
      const base = path.resolve(path.dirname(file), x);
      return go(fs.existsSync(base + '.ts') ? base + '.ts' : base + '.tsx');
    };
    new Function('require', 'module', 'exports', js)(req, m, m.exports);
    return m.exports;
  };
  return go(p);
};
const D = loadTs(path.join(__dirname, '../src/data.ts'));
const S = loadTs(path.join(__dirname, '../src/schengen.ts'));

let n = 0;
const test = (name, f) => { f(); n++; };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} != ${b}`);

// 1ポンド = 200円 = 1.2ユーロ（rates は「母国通貨1あたりの各通貨」）
const R = { base: 'GBP', rates: { JPY: 200, EUR: 1.2 }, updatedAt: 0 };
const trip = (bookings, expenses, members = ['a', 'b', 'c']) => ({ id: 't', name: 'x', emoji: '', bookings, expenses, members: members.map((id) => ({ id, name: id })) });

test('換算：母国通貨はそのまま、ほかは割る', () => {
  near(D.toHome(10, 'GBP', R), 10, 'GBP');
  near(D.toHome(2000, 'JPY', R), 10, 'JPY');
  near(D.toHome(12, 'EUR', R), 10, 'EUR');
});
test('換算：手で直したレートがあれば優先', () => {
  near(D.expHome({ amount: 1000, currency: 'JPY', rate: 0.004 }, R), 4, 'rate');
  near(D.expHome({ amount: 1000, currency: 'JPY' }, R), 5, 'no rate');
});
test('割り勘：3人で均等', () => {
  const r = D.settle(trip([], [{ title: '夕食', amount: 30, currency: 'GBP', paidBy: 'a' }]), R);
  near(r.paid.a, 30, 'paid'); near(r.owe.b, 10, 'owe');
  assert.strictEqual(r.pay.length, 2);
  near(r.pay.reduce((s, p) => s + p.amount, 0), 20, 'total');
  assert.ok(r.pay.every((p) => p.to === 'a'));
});
test('割り勘：一部の人だけで割る・キャンセルは数えない', () => {
  const r = D.settle(trip(
    [{ id: '1', type: 'hotel', title: 'H', start: '2026-01-01', price: 100, currency: 'GBP', paidBy: 'b', splitWith: ['a', 'b'] },
     { id: '2', type: 'hotel', title: 'X', start: '2026-01-01', price: 999, currency: 'GBP', paidBy: 'b', cancelled: true }],
    []), R);
  near(r.owe.a, 50, 'a'); near(r.owe.c, 0, 'c');
  assert.deepStrictEqual(r.pay.map((p) => [p.from, p.to]), [['a', 'b']]);
});
test('割り勘：外貨の支出も母国通貨で精算', () => {
  const r = D.settle(trip([], [{ title: 'ラーメン', amount: 6000, currency: 'JPY', paidBy: 'c' }]), R);
  near(r.pay.reduce((s, p) => s + p.amount, 0), 20, 'JPY→GBP');
});
test('割り勘：割る人がみんな外されていたら全員で割る', () => {
  const r = D.settle(trip([], [{ title: 'x', amount: 30, currency: 'GBP', paidBy: 'a', splitWith: ['zz'] }]), R);
  near(r.owe.b, 10, 'b');
});
test('割り勘：49ペンスの貸し借りも消えない', () => {
  const r = D.settle(trip([], [{ title: 'x', amount: 0.98, currency: 'GBP', paidBy: 'a' }], ['a', 'b']), R);
  assert.strictEqual(r.pay.length, 1);
  near(r.pay[0].amount, 0.49, '0.49');
});
test('割り勘：払った額と負担の合計が一致し、精算後はみんな0', () => {
  const t = trip([], [
    { title: '1', amount: 37.13, currency: 'GBP', paidBy: 'a' },
    { title: '2', amount: 1234, currency: 'JPY', paidBy: 'b', splitWith: ['b', 'c'] },
    { title: '3', amount: 50, currency: 'EUR', paidBy: 'c', splitWith: ['a', 'c'] },
  ]);
  const r = D.settle(t, R);
  const bal = { a: r.paid.a - r.owe.a, b: r.paid.b - r.owe.b, c: r.paid.c - r.owe.c };
  near(bal.a + bal.b + bal.c, 0, 'sum');
  r.pay.forEach((p) => { bal[p.from] += p.amount; bal[p.to] -= p.amount; });
  Object.values(bal).forEach((v) => near(v, 0, 'settled'));
  const det = D.settleDetail(t, R, 'a');
  near(det.reduce((s, x) => s + x.effect, 0), r.paid.a - r.owe.a, 'detail');
});

const days = (a, b) => new Set(S.span(a, b));
test('シェンゲン：入国日と出国日も1日', () => {
  assert.strictEqual(S.span('2026-01-01', '2026-01-10').length, 10);
  assert.strictEqual(S.usedOn(days('2026-01-01', '2026-01-10'), '2026-01-10'), 10);
});
test('シェンゲン：180日より前の滞在は数えない', () => {
  const d = days('2026-01-01', '2026-01-10');
  assert.strictEqual(S.usedOn(d, S.addDays('2026-01-10', 179)), 1);
  assert.strictEqual(S.usedOn(d, S.addDays('2026-01-10', 180)), 0);
});
test('シェンゲン：何も滞在がなければ90日いられる', () => {
  const r = S.stayUntil(new Set(), '2026-03-01');
  assert.strictEqual(r.n, 90);
  assert.strictEqual(r.until, S.addDays('2026-03-01', 89));
});
test('シェンゲン：90日ちょうどはOK、91日目で超える', () => {
  const d = days('2026-01-01', S.addDays('2026-01-01', 89));
  assert.strictEqual(S.firstOver(d), null);
  d.add(S.addDays('2026-01-01', 90));
  assert.strictEqual(S.firstOver(d), S.addDays('2026-01-01', 90));
});
test('シェンゲン：上限まで使ったあと、日数が戻る日', () => {
  const d = days('2026-01-01', S.addDays('2026-01-01', 89));
  const today = S.addDays('2026-01-01', 100);
  const r = S.nextRegain(d, today);
  assert.strictEqual(r.date, S.addDays('2026-01-01', 180));
  assert.strictEqual(S.stayUntil(d, today), null);
});
test('シェンゲン：おかしな日付は空', () => {
  assert.deepStrictEqual(S.span('2026-02-10', '2026-02-01'), []);
  assert.deepStrictEqual(S.span('abc', '2026-02-01'), []);
});
console.log(`money ${n} ok`);
