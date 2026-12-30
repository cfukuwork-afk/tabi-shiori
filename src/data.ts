// 旅のしおり：データの形と保存
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FALLBACK_PER_USD, currencyFromLocale, findCurrency } from './currencies';
import { detectLang, Lang } from './i18n';

export type BookingType = 'flight' | 'train' | 'bus' | 'hotel' | 'car' | 'ticket' | 'food' | 'plan' | 'other';

export const TYPES: { id: BookingType; icon: string; color: string; soft: string }[] = [
  { id: 'flight', icon: 'airplane', color: '#3B5BDB', soft: '#EDF0FB' },
  { id: 'train', icon: 'train', color: '#1F9D74', soft: '#E6F4EF' },
  { id: 'bus', icon: 'bus', color: '#5C7F3A', soft: '#EEF3E8' },
  { id: 'hotel', icon: 'bed', color: '#7048E8', soft: '#F0ECFC' },
  { id: 'car', icon: 'car-sport', color: '#E8590C', soft: '#FCEEE6' },
  { id: 'ticket', icon: 'ticket', color: '#D6336C', soft: '#FBEAF0' },
  { id: 'food', icon: 'restaurant', color: '#B07D00', soft: '#F8F1DF' },
  { id: 'plan', icon: 'flag', color: '#0B7285', soft: '#E3F2F4' },
  { id: 'other', icon: 'bookmark', color: '#6C727C', soft: '#EFEFEF' },
];
/** 旅行の表紙の色（emoji 欄に色コードを入れて使う） */
export const COVERS = ['#15171C', '#FF5B3A', '#3B5BDB', '#1F9D74', '#7048E8', '#D6336C', '#E8590C', '#0B7285', '#B07D00', '#495057'];
export const coverOf = (t: { emoji: string }) => (t.emoji?.startsWith('#') ? t.emoji : COVERS[0]);
export const monogram = (name: string) => {
  const w = name.trim();
  if (!w) return '··';
  if (/^[A-Za-z]/.test(w)) {
    const parts = w.split(/\s+/).filter(Boolean);
    return (parts.length > 1 ? parts[0][0] + parts[1][0] : w.slice(0, 2)).toUpperCase();
  }
  return w.replace(/[0-9０-９\s月年泊日]/g, '').slice(0, 2) || w.slice(0, 2);
};
export const typeOf = (t: BookingType) => TYPES.find((x) => x.id === t) ?? TYPES[TYPES.length - 1];

/** 予約1件（航空券・ホテル・レンタカーなど） */
export type Booking = {
  id: string;
  type: BookingType;
  title: string; // 例：BA 0008 / Hotel Le Marais / Hertz
  start: string; // YYYY-MM-DD
  startTime?: string; // HH:MM
  end?: string; // YYYY-MM-DD（ホテルのチェックアウト・レンタカーの返却など）
  endTime?: string;
  from?: string; // 出発地・受取場所・ホテルの住所
  to?: string; // 到着地・返却場所
  code?: string; // 予約番号・確認番号
  seat?: string; // 座席・部屋など
  price?: number;
  currency?: string;
  paidBy?: string; // 払った人（メンバーID）
  splitWith?: string[]; // 割り勘する人（空なら全員）
  memo?: string;
  photos?: string[]; // スクショ（端末内のURI）
  files?: { name: string; uri: string; mime?: string }[]; // 搭乗券（.pkpass）・PDFのチケット
  tz?: string; createdAt: number;
  cancelled?: boolean; // キャンセルのメールで消さずに印をつける
  u?: number;
};

export type Member = { id: string; name: string; u?: number; done?: number }; // done：共有した旅で「自分の分は入力し終わった」を押した時刻

export type ExpenseCat = 'meal' | 'move' | 'shop' | 'sight' | 'etc';
export const EXP_CATS: { id: ExpenseCat; icon: string }[] = [
  { id: 'meal', icon: 'restaurant-outline' },
  { id: 'move', icon: 'subway-outline' },
  { id: 'shop', icon: 'bag-handle-outline' },
  { id: 'sight', icon: 'camera-outline' },
  { id: 'etc', icon: 'ellipsis-horizontal' },
];
/** 旅行中の出費 */
export type Expense = { id: string; title: string; cat: ExpenseCat; amount: number; currency: string; date: string; paidBy?: string; splitWith?: string[]; rate?: number; photo?: string; u?: number; addBy?: string; by?: string }; // addBy・by：共有した旅で、追加した人・最後に変えた人（メンバーのid）
/** あとで確認する読み取り（読めなかったメール・画像） */
export type InboxItem = { id: string; text?: string; image?: string; file?: { name: string; uri: string; mime?: string }; at: number; u?: number };
/** 持ち物・お土産 */
export type CheckItem = { id: string; text: string; done: boolean; kind?: 'gift'; who?: string; photo?: string; u?: number };

/** 行きたい場所（SNSで見つけた所など） */
export type Wish = { id: string; title: string; url?: string; memo?: string; image?: string; photos?: string[]; likes?: string[]; u?: number; createdAt: number; buyBy?: string }; // buyBy：予約・チケット購入の期限（YYYY-MM-DD）

export type Trip = {
  id: string;
  name: string;
  emoji: string;
  start?: string;
  end?: string;
  members: Member[];
  bookings: Booking[];
  checklist: CheckItem[];
  inbox?: InboxItem[];
  cover?: string; // 表紙の写真（端末内のURI）
  budget?: number; // 旅行の予算（母国通貨）
  expenses?: Expense[]; // 旅行中の出費（食事・お土産など）
  journal?: Record<string, { text?: string; photos?: string[]; u?: number }>; // 日ごとの思い出
  wishes?: Wish[];
  // 共有（共同編集）用。share と myId はこの端末だけのもの
  share?: { code: string; rev: number; dirty?: boolean; syncedAt?: number };
  myId?: string; // 共有した旅行で「自分」はどのメンバーか
  pass?: number; // トリップパス（この旅で有料機能が使える。買った時刻。共有メンバー全員に効く）
  pub?: { id: string; key: string }; // みんなのしおりに公開したとき（この端末だけ。消す・直すための鍵）
  tomb?: Record<string, number>; // 消した項目（id → 消した時刻）
  tombBy?: Record<string, string>; // 消した人（id → メンバーのid）
  bin?: { item: Expense; at: number; by?: string }[]; // 最近消された支出（この端末だけ。戻せるように30日・30件まで）
  metaU?: number; // 名前・表紙・予算を変えた時刻
  settledAt?: number; // 「精算が終わった」を押した時刻（精算のお知らせを止める）
  createdAt: number;
};

export type Settings = { inspire?: boolean; home: string; myName: string; lang: Lang; onboarded: boolean; notify: boolean; remind?: number[]; eve?: boolean; mapApp?: 'ask' | 'apple' | 'google'; theme?: 'auto' | 'light' | 'dark' };

export type RateInfo = { base: string; rates: Record<string, number>; updatedAt: number };

const K_TRIPS = 'ts.trips.v1';
const K_SETTINGS = 'ts.settings.v1';
const K_RATE = 'ts.rate.v1';

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
async function writeJSON(key: string, value: unknown) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {}
}


export const DEFAULT_SETTINGS: Settings = { home: currencyFromLocale(), myName: '', lang: detectLang(), onboarded: false, notify: true };
/** 壊れた・古い形の旅行データを、アプリが落ちない形に直す（バックアップの読み込み・共有の受信でも使う） */
export function normalizeTrip(x: any): Trip | null {
  if (!x || typeof x !== 'object' || typeof x.id !== 'string' || !x.id) return null;
  const arr = (v: any) => (Array.isArray(v) ? v.filter((i) => i && typeof i === 'object' && typeof i.id === 'string') : []);
  const members = arr(x.members).map((m: any) => ({ ...m, name: String(m.name ?? '') }));
  return {
    ...x,
    name: String(x.name ?? ''),
    emoji: String(x.emoji ?? ''),
    members: members.length ? members : [{ id: 'me', name: '' }],
    bookings: arr(x.bookings).map((b: any) => ({ ...b, type: TYPES.some((t) => t.id === b.type) ? b.type : 'other', title: String(b.title ?? ''), start: typeof b.start === 'string' ? b.start : '' })),
    checklist: arr(x.checklist).map((c: any) => ({ ...c, text: String(c.text ?? '') })),
    expenses: x.expenses == null ? x.expenses : arr(x.expenses).filter((e: any) => typeof e.amount === 'number' && isFinite(e.amount)),
    inbox: x.inbox == null ? x.inbox : arr(x.inbox),
    wishes: x.wishes == null ? x.wishes : arr(x.wishes),
    journal: x.journal && typeof x.journal === 'object' ? x.journal : undefined,
    bin: Array.isArray(x.bin) ? x.bin.filter((b: any) => b && b.item && typeof b.item.id === 'string' && typeof b.item.amount === 'number' && isFinite(b.item.amount)) : undefined,
  };
}
export const loadTrips = async () => {
  const raw = await readJSON<any>(K_TRIPS, []);
  return (Array.isArray(raw) ? raw : []).map(normalizeTrip).filter(Boolean) as Trip[];
};
export const saveTrips = (v: Trip[]) => writeJSON(K_TRIPS, v);
export const loadSettings = async () => ({ ...DEFAULT_SETTINGS, ...(await readJSON<Partial<Settings>>(K_SETTINGS, {})) });
export const saveSettings = (s: Settings) => writeJSON(K_SETTINGS, s);

// ---------- 為替 ----------
export const fallbackRates = (base: string): RateInfo => {
  const b = FALLBACK_PER_USD[base] ?? 1;
  const rates: Record<string, number> = {};
  Object.entries(FALLBACK_PER_USD).forEach(([k, v]) => (rates[k] = v / b));
  return { base, rates, updatedAt: 0 };
};
export async function loadRate(base: string): Promise<RateInfo> {
  const r = await readJSON<RateInfo | null>(K_RATE, null);
  return r && r.base === base ? r : fallbackRates(base);
}
/** 返事が来ないまま止まらないよう、ms で打ち切る fetch（1つ目が止まっても次を試せるように） */
export async function fetchTO(url: string, ms = 15000, headers?: Record<string, string>): Promise<Response> {
  const ctl = new AbortController();
  const tm = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, { signal: ctl.signal, headers });
  } finally {
    clearTimeout(tm);
  }
}
export async function fetchRates(base: string): Promise<RateInfo | null> {
  for (const url of [`https://open.er-api.com/v6/latest/${base}`, `https://api.frankfurter.dev/v1/latest?base=${base}`]) {
    try {
      const res = await fetchTO(url);
      if (!res.ok) continue;
      const j = await res.json();
      if (j?.rates) {
        const info: RateInfo = { base, rates: { ...j.rates, [base]: 1 }, updatedAt: Date.now() };
        await writeJSON(K_RATE, info);
        return info;
      }
    } catch {}
  }
  return null;
}
/** amount(cur) を rateInfo.base（母国通貨）に */
export function toHome(amount: number, cur: string, r: RateInfo): number {
  if (cur === r.base) return amount;
  const x = r.rates[cur] ?? fallbackRates(r.base).rates[cur];
  return x ? amount / x : 0;
}

// ---------- 表示 ----------
const commas = (s: string) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const fmtMoney = (n: number, code: string) => {
  const c = findCurrency(code);
  if (!isFinite(n)) n = 0; // 壊れた値で「¥NaN」と出さない
  const [i, d] = Math.abs(n).toFixed(c.decimals).split('.');
  // 丸めると0になる小さなマイナス（-0.004 → -$0.00）にはマイナスをつけない
  const neg = n < 0 && /[1-9]/.test(i + (d ?? ''));
  return `${neg ? '-' : ''}${c.symbol}${commas(i)}${d ? '.' + d : ''}`;
};

export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const parseDate = (s: string) => new Date(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
export const dateStr = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const shiftDate = (s: string, n: number) => {
  const d = parseDate(s);
  d.setDate(d.getDate() + n);
  return dateStr(d);
};
export const daysBetween = (a: string, b: string) => Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86400000);
export const isDate = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
const half = (s: string) => s.replace(/[０-９：．／－]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
/** 手で打った日付を YYYY-MM-DD に（2026/12/3・2026.12.03・全角も）。カレンダーにない日は undefined */
/** 手で打った日付を YYYY-MM-DD に。読めなければ undefined
 *  年あり：2027-01-05・2027/1/5・2027年1月5日（全角も）
 *  年なし：1/5・1-5・1.5・1月5日 → 今日から30日より前なら来年、それ以外は今年として読む（旅の予定は先のことが多いため）
 *  dmy：日/月 の順の国（ヨーロッパ）。どちらの順でも13以上の数があればそちらに合わせる */
export function normDate(s?: string, opts: { today?: Date; dmy?: boolean } = {}): string | undefined {
  const x = half(s ?? '').trim();
  const ok = (y: number, mo: number, d: number) => {
    const t = new Date(Date.UTC(y, mo - 1, d));
    if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return undefined;
    return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  };
  let m = x.match(/^(\d{4})\s*[-\/.年]\s*(\d{1,2})\s*[-\/.月]\s*(\d{1,2})\s*日?$/);
  if (m) return ok(+m[1], +m[2], +m[3]);
  let mo: number, d: number;
  if ((m = x.match(/^(\d{1,2})\s*月\s*(\d{1,2})\s*日?$/))) { mo = +m[1]; d = +m[2]; }
  else if ((m = x.match(/^(\d{1,2})\s*[-\/.]\s*(\d{1,2})$/))) {
    const a = +m[1], b = +m[2];
    const dmy = a > 12 ? true : b > 12 ? false : !!opts.dmy;
    [mo, d] = dmy ? [b, a] : [a, b];
  } else return undefined;
  const today = opts.today ?? new Date();
  let y = today.getFullYear();
  if (Date.UTC(y, mo - 1, d) < Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - 86400000 * 30) y += 1;
  return ok(y, mo, d);
}
/** 手で打った時刻を HH:MM に（9:30・930・9.30・9時30分・9h30・9:30pm・全角も）。読めなければ undefined */
export function normTime(s?: string): string | undefined {
  let x = half(s ?? '').trim().toLowerCase().replace(/\s+/g, '');
  if (!x) return undefined;
  const pm = /(pm|午後)/.test(x);
  const am = /(am|午前)/.test(x);
  x = x.replace(/(am|pm|午前|午後)/g, '');
  let m = x.match(/^(\d{1,2})(?:[:.h時](\d{1,2})?分?)?$/) ?? x.match(/^(\d{1,2})(\d{2})$/);
  if (!m) return undefined;
  let h = +m[1];
  const mi = m[2] ? +m[2] : 0;
  if (pm && h < 12) h += 12;
  if (am && h === 12) h = 0;
  if (h > 23 || mi > 59) return undefined;
  return `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
}

/** 旅行の期間（手入力がなければ予約から自動で） */
export function tripRange(t: Trip): { start?: string; end?: string } {
  const ds: string[] = [];
  t.bookings.forEach((b) => {
    if (isDate(b.start)) ds.push(b.start);
    if (isDate(b.end)) ds.push(b.end!);
  });
  ds.sort();
  return { start: t.start || ds[0], end: t.end || ds[ds.length - 1] };
}

/** 旅行の全日程（予約のない日も含む。最大60日） */
export function tripDays(t: Trip): string[] {
  const { start, end } = tripRange(t);
  const set = new Set<string>(timeline(t).map((d) => d.date));
  Object.keys(t.journal ?? {}).forEach((d) => set.add(d));
  if (start && end && daysBetween(start, end) <= 60) for (let d = start; d <= end; d = shiftDate(d, 1)) set.add(d);
  return [...set].sort();
}
export const isPast = (t: Trip, today = todayStr()) => {
  const { end } = tripRange(t);
  return !!end && end < today;
};
export const memoryPhotos = (t: Trip) => Object.values(t.journal ?? {}).flatMap((j) => j.photos ?? []);

/** しおり用：日付ごとの予定（ホテル・レンタカーは開始日と終了日の両方に出す） */
export type TimelineItem = { booking: Booking; edge: 'start' | 'end' | 'single'; time?: string };
// 時刻のないホテル・レンタカーは、ふつうの時間帯で並べる（チェックアウトは朝・チェックインは午後）
const sortTime = (it: TimelineItem) => it.time ?? (it.booking.type === 'hotel' ? (it.edge === 'end' ? '10:00' : it.edge === 'start' ? '15:00' : '99') : it.booking.type === 'car' ? (it.edge === 'end' ? '18:00' : '09:00') : '99');
export function timeline(t: Trip): { date: string; items: TimelineItem[] }[] {
  const map = new Map<string, TimelineItem[]>();
  const push = (d: string, it: TimelineItem) => map.set(d, [...(map.get(d) ?? []), it]);
  t.bookings.forEach((b) => {
    if (!isDate(b.start)) return;
    const long = (b.type === 'hotel' || b.type === 'car') && isDate(b.end) && b.end !== b.start;
    if (long) {
      push(b.start, { booking: b, edge: 'start', time: b.startTime });
      push(b.end!, { booking: b, edge: 'end', time: b.endTime });
    } else push(b.start, { booking: b, edge: 'single', time: b.startTime });
  });
  return [...map.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, items]) => ({ date, items: items.sort((x, y) => sortTime(x).localeCompare(sortTime(y))) }));
}

/** ホテルに泊まる夜の数（同じ夜に重なる予約・重複は1泊として数える） */
export function hotelNights(t: Trip): number {
  const nights = new Set<string>();
  t.bookings.forEach((b) => {
    if (b.type !== 'hotel' || b.cancelled || !isDate(b.start) || !isDate(b.end)) return;
    for (let d = b.start; d < b.end! && nights.size < 400; d = shiftDate(d, 1)) nights.add(d);
  });
  return nights.size;
}

/** 次の予定（今日以降でいちばん近いもの） */
export function nextUp(trips: Trip[], now = todayStr()): { trip: Trip; item: TimelineItem; date: string } | null {
  let best: { trip: Trip; item: TimelineItem; date: string } | null = null;
  trips.forEach((trip) =>
    timeline(trip).forEach(({ date, items }) => {
      if (date < now) return;
      items.forEach((item) => {
        const key = date + (item.time ?? '99');
        if (!best || key < best.date + (best.item.time ?? '99')) best = { trip, item, date };
      });
    }),
  );
  return best;
}

/** 出費を母国通貨に（手で直したレートがあればそれを使う） */
export const expHome = (e: Expense, r: RateInfo) => {
  const v = e.rate && e.rate > 0 && e.currency !== r.base ? e.amount * e.rate : toHome(e.amount, e.currency, r);
  return isFinite(v) ? v : 0;
};
/** 費用の合計（母国通貨）。キャンセルした予約は数えない */
export function tripTotal(t: Trip, r: RateInfo) {
  return (
    t.bookings.reduce((s, b) => s + (b.price && isFinite(b.price) && !b.cancelled ? toHome(b.price, b.currency || r.base, r) : 0), 0) +
    (t.expenses ?? []).reduce((s, e) => s + expHome(e, r), 0)
  );
}

/** 割り勘：だれがいくら払って、だれが誰にいくら渡せばいいか（母国通貨） */
/** 貸し借りの内訳：その人の差し引き（払った額−自分の分）に、どの予定・支出がいくら効いているか */
export function settleDetail(t: Trip, r: RateInfo, id: string) {
  const ids = t.members.map((m) => m.id);
  const out: { title: string; type?: string; date: string; paid: number; share: number; effect: number }[] = [];
  const items = [
    ...t.bookings.filter((b) => !b.cancelled).map((b) => ({ title: b.title, type: b.type as string | undefined, date: b.start, price: b.price, currency: b.currency, paidBy: b.paidBy, splitWith: b.splitWith, home: undefined as number | undefined })),
    ...(t.expenses ?? []).map((e) => ({ title: e.title, type: undefined as string | undefined, date: e.date, price: e.amount, currency: e.currency, paidBy: e.paidBy, splitWith: e.splitWith, home: expHome(e, r) })),
  ];
  for (const b of items) {
    if (!b.price || !isFinite(b.price)) continue;
    const v = b.home ?? toHome(b.price, b.currency || r.base, r);
    if (!isFinite(v)) continue;
    const payer = b.paidBy && ids.includes(b.paidBy) ? b.paidBy : ids[0];
    const sel = [...new Set(b.splitWith ?? [])].filter((i) => ids.includes(i));
    const among = sel.length ? sel : ids;
    const paid = payer === id ? v : 0;
    const share = among.includes(id) ? v / among.length : 0;
    if (!paid && !share) continue;
    out.push({ title: b.title || '', type: b.type, date: b.date || '', paid, share, effect: paid - share });
  }
  return out.sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect));
}

export function settle(t: Trip, r: RateInfo) {
  const ids = t.members.map((m) => m.id);
  const paid: Record<string, number> = {};
  const owe: Record<string, number> = {};
  ids.forEach((i) => ((paid[i] = 0), (owe[i] = 0)));
  const items = [
    ...t.bookings.filter((b) => !b.cancelled).map((b) => ({ price: b.price, currency: b.currency, paidBy: b.paidBy, splitWith: b.splitWith, home: undefined as number | undefined })),
    ...(t.expenses ?? []).map((e) => ({ price: e.amount, currency: e.currency, paidBy: e.paidBy, splitWith: e.splitWith, home: expHome(e, r) })),
  ];
  items.forEach((b) => {
    if (!b.price || !isFinite(b.price)) return;
    const v = b.home ?? toHome(b.price, b.currency || r.base, r);
    if (!isFinite(v)) return;
    const payer = b.paidBy && ids.includes(b.paidBy) ? b.paidBy : ids[0];
    // 割る人がみんなメンバーから外されていたら、全員で割る（お金が計算から消えないように）
    const sel = [...new Set(b.splitWith ?? [])].filter((i) => ids.includes(i));
    const among = sel.length ? sel : ids;
    if (!payer || !among.length) return;
    paid[payer] += v;
    among.forEach((i) => (owe[i] += v / among.length));
  });
  const bal = ids.map((i) => ({ id: i, v: paid[i] - owe[i] }));
  const pay: { from: string; to: string; amount: number }[] = [];
  // 端数の扱い：円なら0.5円未満、ポンド・ドル・ユーロなら0.5ペンス・セント未満を「済み」とみなす（以前は通貨に関係なく0.5で、49ペンスの貸し借りが消えていた）
  const eps = 0.5 / 10 ** (findCurrency(r.base)?.decimals ?? 2);
  const cred = bal.filter((b) => b.v > eps).sort((a, b) => b.v - a.v);
  const debt = bal.filter((b) => b.v < -eps).sort((a, b) => a.v - b.v);
  let i = 0;
  let j = 0;
  while (i < debt.length && j < cred.length) {
    const x = Math.min(-debt[i].v, cred[j].v);
    pay.push({ from: debt[i].id, to: cred[j].id, amount: x });
    debt[i].v += x;
    cred[j].v -= x;
    if (debt[i].v > -eps) i++;
    if (cred[j].v < eps) j++;
  }
  return { paid, owe, pay };
}
