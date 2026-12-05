// 予約メールやスクショの文字から、予約の中身を読み取る（ネットに送らず端末の中だけで）
import { Booking, BookingType } from './data';
import { airportCode, isAirportCode } from './airportNames';

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
  january: 1, february: 2, march: 3, april: 4, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  // フランス語・スペイン語・ドイツ語・イタリア語・ポルトガル語
  janvier: 1, février: 2, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, août: 8, aout: 8, septembre: 9, octobre: 10, novembre: 11, décembre: 12, decembre: 12,
  enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
  januar: 1, februar: 2, märz: 3, maerz: 3, juni: 6, juli: 7, oktober: 10, dezember: 12,
  gennaio: 1, febbraio: 2, aprile: 4, maggio: 5, giugno: 6, luglio: 7, settembre: 9, ottobre: 10, dicembre: 12,
  janeiro: 1, fevereiro: 2, março: 3, maio: 5, junho: 6, julho: 7, setembro: 9, outubro: 10, dezembro: 12,
  okt: 10, dez: 12, mär: 3, mrz: 3, déc: 12, févr: 2, avr: 4, juil: 7, ene: 1, dic: 12, ago: 8, set: 9, out: 10, mag: 5, giu: 6, lug: 7, ott: 10,
};
const MON_RE = '(' + Object.keys(MONTHS).sort((a, b) => b.length - a.length).join('|') + ')';
// 英語のふつうの単語と同じ月の略語（Check-out 5 → 10月5日 にならないように、年がついているときだけ月として読む）
const AMBIG_MON = new Set(['out', 'set', 'ago', 'mag']);
const pad = (n: number) => String(n).padStart(2, '0');

type Found = { date: string; index: number; line: string };

/** 文中の日付をすべて見つける（年がなければ今日以降のいちばん近い年） */
// 往復のメールを便ごとに読むとき、メール全体で「アメリカ式の日付か」を決めるための文脈
let DATE_CTX: string | null = null;
export function findDates(text: string, today = new Date()): Found[] {
  const out: Found[] = [];
  const add = (y: number | null, m: number, d: number, index: number) => {
    if (m < 1 || m > 12 || d < 1 || d > 31) return;
    let yy = y ?? today.getFullYear();
    if (yy < 100) yy += 2000;
    if (y == null) {
      const cand = new Date(yy, m - 1, d);
      if (cand.getTime() < today.getTime() - 86400000 * 30) yy += 1;
    }
    // 2月31日・4月31日・うるう年でない2月29日など、カレンダーにない日は読まない
    if (new Date(Date.UTC(yy, m - 1, d)).getUTCDate() !== d) return;
    const line = text.slice(text.lastIndexOf('\n', index) + 1, text.indexOf('\n', index) === -1 ? undefined : text.indexOf('\n', index));
    out.push({ date: `${yy}-${pad(m)}-${pad(d)}`, index, line });
  };
  const mon = MON_RE + '(?![a-zà-ÿ])';
  let m: RegExpExecArray | null;
  const r1 = /(20\d{2})\s?[\/\-.年년]\s?(\d{1,2})\s?[\/\-.月월]\s?(\d{1,2})\s?[日일]?/g; // 2026-02-14 / 2026年2月14日
  while ((m = r1.exec(text))) add(+m[1], +m[2], +m[3], m.index);
  const r2 = new RegExp(`(?<![\\d:])(\\d{1,2})(?:st|nd|rd|th|er|º)?\\.?(?:[\\s\\-]|de\\s)*${mon}\\.?,?(?:[\\s\\-]|de\\s)*(20\\d{2}|\\d{2}(?!\\d|:|[\\-/.]?\\s*[a-zà-ÿ]))?`, 'gi'); // 14 Feb 2026 / 24JUN26 / 15 de diciembre de 2026
  while ((m = r2.exec(text))) if (m[3] || !AMBIG_MON.has(m[2].toLowerCase())) add(m[3] ? +m[3] : null, MONTHS[m[2].toLowerCase()], +m[1], m.index);
  const r3 = new RegExp(`(?<![a-zà-ÿ])${mon}\\.?\\s+(\\d{1,2})(?!\\d|:)(?:st|nd|rd|th)?,?\\s*(20\\d{2})?`, 'gi'); // Feb 14, 2026
  while ((m = r3.exec(text))) if (m[3] || !AMBIG_MON.has(m[1].toLowerCase())) add(m[3] ? +m[3] : null, MONTHS[m[1].toLowerCase()], +m[2], m.index);
  const r4 = /(?<![\d\/])(\d{1,2})\s?[月월]\s?(\d{1,2})\s?[日일]/g; // 2月14日（年なし）
  while ((m = r4.exec(text))) {
    if (/20\d{2}\s?[年년]\s?$/.test(text.slice(Math.max(0, m.index - 6), m.index))) continue;
    add(null, +m[1], +m[2], m.index);
  }
  const r5 = /(?<![\d\/.])(\d{1,2})[\/.](\d{1,2})[\/.](20\d{2})/g; // 14/02/2026・14.02.2026（ヨーロッパ式）
  while ((m = r5.exec(text))) {
    // ふつうは 日/月/年。2つ目が13以上なら アメリカ式の 月/日/年
    // どちらも12以下で決められないときは、アメリカのメールらしさ（午前・午後表記、ドル）で 月/日/年 と読む
    const ctx = DATE_CTX ?? text;
    const usLike = (/\d\s?(am|pm)\b/i.test(ctx) || /(US\$|USD|\$\s?\d)/.test(ctx)) && !/(€|£|EUR|GBP|AUD|CAD|NZD|A\$|C\$|R\$|BRL|MXN|ARS|CLP|COP|PEN|united kingdom|\bvoos?\b|viagem|passagem|vuelo|viaje|réservation|voyage|buchung|reise|prenotazione|viaggio|\b[A-Z]{1,2}\d{1,2}[A-Z]?\s?\d[A-Z]{2}\b)/.test(ctx);
    const us = (+m[2] > 12 && +m[1] <= 12) || (+m[1] <= 12 && +m[2] <= 12 && usLike);
    add(+m[3], us ? +m[1] : +m[2], us ? +m[2] : +m[1], m.index);
  }
  // 同じ位置の重複を消して、出てきた順に
  const seen = new Set<string>();
  return out
    .sort((a, b) => a.index - b.index)
    .filter((f) => {
      const k = f.date + ':' + Math.floor(f.index / 3);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
}

const findTimes = (s: string) => {
  const out: string[] = [];
  const re = /(?<!\d)([01]?\d|2[0-3])[:：時h]([0-5]\d)(?!\d)\s*(am|pm|AM|PM)?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    let h = +m[1];
    if (m[3] && /pm/i.test(m[3]) && h < 12) h += 12;
    if (m[3] && /am/i.test(m[3]) && h === 12) h = 0;
    out.push(`${pad(h)}:${m[2]}`);
  }
  // 「15時」「15時頃」（分のない日本語の時刻）も、書かれた順に
  const ji = [...s.matchAll(/(?<!\d)([01]?\d|2[0-3])\s*時(?![間\d])/g)];
  if (ji.length) {
    const all = [...[...s.matchAll(re)].map((m, i) => ({ i: m.index ?? 0, v: out[i] })), ...ji.map((m) => ({ i: m.index ?? 0, v: `${pad(+m[1])}:00` }))];
    return all.sort((a, b) => a.i - b.i).map((x) => x.v);
  }
  return out;
};

// 通貨の書き方 → 通貨コード（長いものから順に調べる）
const CUR_SIGNS: [string, string][] = [
  ['NZ$', 'NZD'], ['A$', 'AUD'], ['AU$', 'AUD'], ['C$', 'CAD'], ['CA$', 'CAD'], ['HK$', 'HKD'], ['S$', 'SGD'], ['NT$', 'TWD'], ['US$', 'USD'],
  ['R$', 'BRL'], ['MX$', 'MXN'], ['$', 'USD'], ['£', 'GBP'], ['€', 'EUR'], ['¥', 'JPY'], ['円', 'JPY'], ['₩', 'KRW'], ['원', 'KRW'], ['฿', 'THB'],
  ['₹', 'INR'], ['Rs.', 'INR'], ['₺', 'TRY'], ['₫', 'VND'], ['₱', 'PHP'], ['zł', 'PLN'], ['Kč', 'CZK'], ['Ft', 'HUF'], ['RM', 'MYR'], ['Rp', 'IDR'],
  ['元', 'CNY'], ['RMB', 'CNY'], ['ユーロ', 'EUR'], ['ドル', 'USD'], ['ポンド', 'GBP'], ['ウォン', 'KRW'], ['バーツ', 'THB'],
];
const ISO = ['JPY','GBP','EUR','USD','KRW','AUD','CAD','NZD','CNY','TWD','HKD','SGD','THB','PHP','MYR','IDR','VND','INR','CHF','SEK','NOK','DKK','ISK','PLN','CZK','HUF','TRY','AED','QAR','SAR','ILS','ZAR','MXN','BRL','ARS','CLP'];
const esc = (x: string) => x.replace(/[$.]/g, (c) => '\\' + c);
const SIGN_RE = [...CUR_SIGNS.map(([k]) => k)].sort((x, y) => y.length - x.length).map(esc).join('|');
const CUR_RE = `(${ISO.join('|')}|${SIGN_RE})`;
const SUF_RE = `(${ISO.join('|')}|${SIGN_RE.replace(/\|\\\$(?=\||$)/, '')}|kr)`;
const curCode = (x?: string, num?: string) => {
  if (!x) return undefined;
  if (ISO.includes(x)) return x;
  if (x === 'kr') return 'SEK';
  return CUR_SIGNS.find(([k]) => k === x)?.[1];
};

/** "1.234,56" "1,234.56" "59,00" "12,980" を数字に */
export function toNumber(raw: string): number {
  const s = raw.replace(/[\s\u202f，]/g, (c) => (c === '，' ? ',' : ''));
  const lastSep = Math.max(s.lastIndexOf('.'), s.lastIndexOf(','));
  if (lastSep < 0) return parseFloat(s);
  const tail = s.length - lastSep - 1;
  if (tail === 3 && s.split(/[.,]/).length >= 2 && !(s[lastSep] === '.' && s.indexOf(',') < 0 && s.split('.').length === 2 && /^0/.test(s))) {
    return parseFloat(s.replace(/[.,]/g, '')); // 区切りのあとが3桁 → 桁区切り
  }
  return parseFloat(s.slice(0, lastSep).replace(/[.,]/g, '') + '.' + s.slice(lastSep + 1));
}

const STRONG = /(お支払い?金額|お支払い?総額|お支払い?予定金額|お支払い?合計|支払金額|ご請求|total (?:paid|amount|charged|price|due)|amount (?:paid|charged)|payment total|grand total|estimated total|total amount|you paid|charged)/i;
const NORMAL = /(合計|総額|総計|total|summe|montant|importe)/i;
const WEAK = /(price|料金|運賃|fare|金額|代金|cost)/i;
const PENALTY = /(per night|\/\s?night|1泊あたり|1泊|avg|average|daily rate|per day|\bx\s?\d|×|割引|クーポン|discount|coupon|手数料|概算|うち|cleaning|清掃|サービス料|service fee|taxes|booking fee|消費税(?!込)|税金|deposit|保証金|refund|返金|ポイント|points|saved|節約)/i;

/** 合計金額らしいもの：「お支払い金額」＞「合計」＞「料金」の順、1泊あたり・割引・手数料の行は避ける */
export function findPrice(text0: string): { price?: number; currency?: string } {
  // 「1万2000円」「3.5万円」→ 12000円・35000円
  const text = text0.replace(/(\d+(?:\.\d+)?)\s?万\s?(\d{1,4})?(?=\s?円)/g, (_m, a: string, b?: string) => String(Math.round(+a * 10000 + (b ? +b : 0))));
  const r = findPriceRaw(text);
  // 中国語の「¥」は人民元（かなが無く、简体・繁体の言葉があるとき）
  if (r.currency === 'JPY' && !/円/.test(text) && !/[\u3040-\u30ff]/.test(text) && /(总价|總價|订单|訂單|人民币|人民幣|元|酒店|入住|退房|支付|付款)/.test(text)) r.currency = 'CNY';
  return r;
}
function findPriceRaw(text: string): { price?: number; currency?: string } {
  const num = '(\\d{1,3}(?:[.,，  \u202f]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)';
  const re = new RegExp(`(-|−)?(?<![A-Za-z])${CUR_RE}?\\s?${num}\\s?${SUF_RE}?(?![A-Za-z])`, 'g');
  const lines = text.split(/\n/);
  let best: { v: number; cur?: string; score: number } | null = null;
  lines.forEach((line, i) => {
    let label = STRONG.test(line) ? 6 : NORMAL.test(line) ? 4 : WEAK.test(line) ? 1 : 0;
    if (!label && /(合計|総額|total)\s*[:：]?\s*$/i.test(lines[i - 1] ?? '')) label = 3; // ラベルが前の行にある
    const pen = PENALTY.test(line) && !STRONG.test(line) ? 5 : 0;
    let m: RegExpExecArray | null;
    re.lastIndex = 0;
    while ((m = re.exec(line))) {
      if (m[1]) continue; // マイナスは割引
      const cur = m[2] || m[4];
      if (!cur) continue; // 通貨のない数字は予約番号や日付かもしれない
      const v = toNumber(m[3]);
      if (!v || v > 10_000_000_000) continue;
      // 「$1,045.23 CAD」のように両方あるときは後ろのコードを優先
      const code = (m[4] && m[2] === '$' ? curCode(m[4]) : undefined) ?? curCode(m[2]) ?? curCode(m[4]);
      // かっこの中（概算の円換算など）は少し下げる
      const inParen = /[（(][^）)]*$/.test(line.slice(0, m.index)) ? 1 : 0;
      const score = label - pen - inParen + Math.log10(v + 1) / 20 + i / 10000;
      if (!best || score > best.score) best = { v, cur: code, score };
    }
  });
  return best ? { price: (best as any).v, currency: (best as any).cur } : {};
}

const KEYS: Record<BookingType, RegExp> = {
  flight: /(flight|boarding|airline|\bvoos?\b|\bvuelos?\b|\bvol\b|\bvols\b|\bflug\b|\bvolo\b|cartões de embarque|tarjeta de embarque|carte d'embarquement|bordkarte|linhas a[ée]reas|aerol[ií]neas?|airways|搭乗|航空|便名|フライト|항공|탑승|航班|登机|出発空港|terminal|gate|ryanair|easyjet|\bana\b|\bjal\b|lufthansa|emirates|peach|ピーチ|jetstar|ジェットスター|skymark|スカイマーク|zipair|airasia|vueling|wizz|klm|air france|united|delta|cathay|singapore airlines)/gi,
  train: /(eurostar|train|rail|tgv|inoui|ouigo|sncf|trainline|carriage \d|montparnasse|st\.? pancras|gare (?:du|de|d')|stazione|estación|coach \d+, seat|fahrkarte|hinfahrt|rückfahrt|rueckfahrt|\bzug\b|\bice\s?\d|\bic\s?\d|\bec\s?\d|\bhbf\b|hauptbahnhof|\bgleis\b|\bwagen\b|bahncard|jízdenk|\bvlak|nádraží|\bhl\.\s?n\.?|\beticket\b|\btgv\b|\bouigo|\bsncf|\birctc|\bpnr no|train no|高鐵|高铁|台灣高鐵|新幹線|기차|열차|ktx|高铁|火车|列車|特急|号車|coach \d|platform|trenitalia|sncf|renfe|deutsche bahn|\bdb\b|japan rail|jr|trainline|national rail|advance single|off-peak|anytime return|\bsingle\b|standard class|first class|railcard|乗車|のぞみ|ひかり|はやぶさ|えきねっと|ex予約)/gi,
  bus: /(\bbus\b|coach|flixbus|national express|megabus|高速バス|夜行バス|autobus|\bbusem\b|regiojet bus|\bAN\b|zastávk|bus stop|busbahnhof|ZOB\b)/gi,
  hotel: /(hotel|ホテル|check-?in|チェックイン|check-?out|チェックアウト|booking\.com|airbnb|宿泊|泊|room|客室|hostel|ゲストハウス|旅館|expedia|agoda|hilton|marriott|hyatt|ihg|accor|for stay|宿泊施設|一休|ryokan|inn\b|nights?\b|호텔|체크인|체크아웃|숙소|숙박|酒店|飯店|入住|退房|民宿|hôtel|unterkunft|alojamiento|albergo|arriv[ée]e|nuits?\b|ibis|novotel|mercure|premier inn|travelodge)/gi,
  car: /(rental car|car hire|mietwagen|autovermietung|location de voiture|alquiler de coches?|noleggio auto|aluguel de carro|レンタカー|pick-?up|drop-?off|hertz|avis|europcar|sixt|enterprise|返却|受取|貸渡|貸出|車両クラス|car class|vehicle)/gi,
  ticket: /(ticket|チケット|入場|admission|museum|美術館|tour|ツアー|event|コンサート|concert|show|公演|klook|kkday|getyourguide|viator|tiqets|ユニバーサル|usj|ディズニー|disney|パス|利用日|入園|入館|テーマパーク|アクティビティ|activity|experience|skip-the-line)/gi,
  food: /(restaurant|レストラン|reservation for|table for|party of \d|予約人数|opentable|食べログ|コース|resy|thefork|tablecheck|식당|레스토랑|餐厅|餐廳|bistro|trattoria|ristorante)/gi,
  plan: /$^/g,
  other: /$^/g,
};

const CRUISE = /(cruise|crucero|croisière|kreuzfahrt|crociera|cruzeiro|クルーズ|游轮|邮轮|크루즈|embarkation|disembark|puerto de embarque|ship name|nombre del barco|schiff|navire|stateroom|cabin no)/gi;
export function guessType(text: string): BookingType {
  text = text.replace(/\((?:GMT|UTC|CET|CEST|EET|EEST|WET|WEST|BST|JST|KST|EST|EDT|CST|CDT|MST|MDT|PST|PDT|AEST|AEDT|IST|SGT|HKT)\)/g, ' ');
  if ((text.match(CRUISE) ?? []).length >= 2 && !/\b[A-Z0-9]{2}\s?\d{2,4}\b.*\n?.*\b(?:flight|flug|vuelo|vol)\b/i.test(text)) return 'other';
  let best: BookingType = 'other';
  let score = 0;
  (Object.keys(KEYS) as BookingType[]).forEach((k) => {
    const n = (text.match(KEYS[k]) ?? []).length * (k === 'flight' && /[A-Z]{2}\s?\d{2,4}/.test(text) ? 1.5 : 1) + (k === 'flight' && /\b[A-Z0-9]{2}\s?\d{2,4}\b/.test(text) && (/\([A-Z]{3}\)/.test(text) || (text.match(/^\s*[A-Z]{3}\s*$/gm) ?? []).length >= 2) ? 3 : 0);
    if (n > score) ((score = n), (best = k));
  });
  return best;
}

const cleanLine = (s: string) => s.replace(/\s+/g, ' ').trim();
const firstMatch = (text: string, re: RegExp) => {
  const m = text.match(re);
  return m ? cleanLine(m[1]) : undefined;
};

/** 予約番号（「予約番号」「Confirmation」「Booking reference」「PNR」の後ろ） */
function findCode(text: string) {
  const label =
    '(?:予約番号|予約コード|確認番号|予約確認番号|確認コード|予約ID|예약번호|예약 번호|訂位代號|訂位代号|预订编号|預訂編號|订单号|buchungscode|código de reserva|código da reserva|seu código de reserva é|localizador|pnr reference|ticket reference|votre réservation|ihre reservierung|su reserva|la tua prenotazione|buchungsnummer|auftragsnummer|référence(?: de (?:réservation|dossier))?|code de réservation|num[ée]ro de r[ée]servation|n° de r[ée]servation|reservierungsnummer|número de reserva|localizador|código de reserva|clave de reservación|codice di prenotazione|booking id|order (?:reference|number|no\\.?)|(?:individual |flight )?(?:reservation|booking) (?:code|ref(?:erence)?\\b\\.?)|buchungsreferenz|buchungscode|filekey|pnr no\\.?|bokningsreferens|bestillingsreferanse|bestillingsnummer|reservationsnummer|varausnumero|rezervační kód|kod rezerwacji|número de localizador|itinerary(?: number| no\\.?| #)?|confirmation(?: number| code| no\\.?)?|booking (?:reference|ref\\.?|number|no\\.?|code)|reservation (?:number|code|no\\.?)|pnr|record locator)';
  const re = new RegExp(label + '\\s*(?:\\([^)\\n]{1,12}\\))?\\s*[:：#*\\s]*\\s*([A-Za-z0-9][A-Za-z0-9\\-.]{3,18}[A-Za-z0-9])', 'gi');
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const c = m[1];
    if (/\d/.test(c) || /^[A-Z]{5,8}$/.test(c)) return c;
    re.lastIndex = m.index + 1; // 違ったら次のラベルを探す
  }
  return undefined;
}

/** テキスト → 予約の下書き（読み取れたところだけ） */
export function parseBooking(text: string, today = new Date()): Partial<Booking> {
  const sc = schemaBookings(text);
  if (sc.length) return sc[0];
  text = text.replace(/<<<SCHEMA[\s\S]*?SCHEMA>>>/g, '');
  // 全角の数字・英字・記号（ＯＣＲや日本のメールに多い）を半角に。かっこ等はそのまま
  const t = text
    .replace(/\r/g, '')
    // 列がくっついた「08MARDEPART」→「08MAR DEPART」
    .replace(/(\d{1,2})(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(?=[A-Z]{3,})/g, '$1$2 ')
    .replace(/[０-９Ａ-Ｚａ-ｚ：／－．，＃＄]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/￥/g, '¥')
    .replace(/\u3000/g, ' ');
  const { body: t2, subjects } = stripForward(t);
  return parseClean(t2, subjects, today);
}

// 転送のときに付く見出し（From: / Date: / 件名: など）は予約の中身ではない。日付を読み違えないように外し、件名だけ取っておく
const FWD_MARK = /^\s*(?:-{2,}\s*(?:forwarded message|original message|転送メッセージ|転送されたメッセージ|元のメッセージ|message transféré|weitergeleitete nachricht|mensaje reenviado)\s*-{2,}|begin forwarded message:?|転送されたメッセージ:?|-{5,}\s*original message\s*-{5,})\s*$/i;
const HDR = /^\s*(?:from|sent|date|to|cc|subject|差出人|送信者|送信日時|日付|宛先|件名|cc|de|envoyé|à|objet|von|gesendet|an|betreff|enviado|para|asunto)\s*[:：]/i;
const FROM_HDR = /^\s*(?:from|差出人|送信者|de|von)\s*[:：]/i;
function stripForward(t: string) {
  const lines = t.split('\n');
  const subjects: string[] = [];
  const out: string[] = [];
  const cleanSubj = (x: string) => x.replace(/^\s*((?:re|fwd?|fw|tr|wg|转发|転送)\s*[:：]\s*)+/i, '').trim();
  if (lines[0] && !HDR.test(lines[0])) subjects.push(cleanSubj(lines[0]));
  let inHdr = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (FWD_MARK.test(l)) { inHdr = true; continue; }
    // 見出しの印がなくても、From: と Date:/Subject: が続くまとまりは転送の見出し（1行だけの「Date:」は予約の中身）
    const block = i < 12 && HDR.test(l) && lines.slice(i, i + 4).filter((x) => HDR.test(x)).length >= 2 && lines.slice(i, i + 4).some((x) => FROM_HDR.test(x));
    if (inHdr || block) {
      if (!l.trim()) { if (inHdr) inHdr = false; continue; }
      const m = l.match(/^\s*(?:subject|件名|objet|betreff|asunto)\s*[:：]\s*(.+)$/i);
      if (m) subjects.push(cleanSubj(m[1]));
      if (HDR.test(l)) { inHdr = true; continue; }
      inHdr = false;
    }
    out.push(l);
  }
  return { body: out.join('\n'), subjects: subjects.filter(Boolean) };
}

// 日付のそばにあると「予約の日」ではないことば（予約した日・キャンセル期限・支払い期限・転送日など）
const NOISE = /(booked on|expir|valid until|gültig bis|有効期限|confirmation date|purchase date|date of purchase|transaction date|ticket(?:ing)? date|booking date|date booked|date of (?:booking|change|issue|purchase)|issue date|order date|buchungsdatum|datum der buchung|ausstellungsdatum|fecha de (?:emisión|reserva)|date d'émission|発券日|issued|予約(?:受付)?日|申込日|受付日時|予約日時|発行日|購入日|cancel|キャンセル|取消|期限|deadline|until \d|by \d|payment|支払|お支払|due|réservé le|annul|storn|gebucht am)/i;
// チェーンの名前（行にこれがあれば施設名の候補。所在地だけの名前の前に付ける）
const BRANDS = ['premier inn', 'travelodge', 'holiday inn express', 'holiday inn', 'hilton garden inn', 'hampton by hilton', 'doubletree', 'hilton', 'marriott', 'courtyard', 'sheraton', 'westin', 'hyatt', 'ibis', 'novotel', 'mercure', 'pullman', 'sofitel', 'radisson', 'best western', 'crowne plaza', 'intercontinental', 'citizenm', 'motel one', 'moxy', 'hoxton', 'apa', 'アパホテル', '東横inn', '東横イン', 'ドーミーイン', 'ルートイン', 'スーパーホテル', 'リッチモンドホテル', '相鉄フレッサイン', 'ダイワロイネット', 'ヴィアイン', 'コンフォートホテル', 'カンデオ', 'ホテルグレイスリー', 'ハイアット', 'ヒルトン', 'マリオット'];
const LOC_ONLY_BRANDS = ['premier inn', 'travelodge'];
const NOT_NAME = /(thank|thanks|booking|booked|confirm|reservation|your |dear |hello|hi |予約|ありがとう|ご利用|確定|様|さん|お知らせ|merci|danke|gracias|https?:|www\.|@|price|total|合計|料金|room type|部屋|nights?\b|泊|check-?in|check-?out|チェックイン|チェックアウト|^\d|£|€|\$|¥|円)/i;
const HOTEL_WORD = /(hotel|hôtel|hostel|inn\b|resort|suites?\b|lodge|apartments?|apart-?hotel|guest ?house|b&b|ホテル|旅館|ホステル|イン\b|INN|荘|館|亭|リゾート|ゲストハウス|民宿|호텔|酒店|飯店|hyatt|hilton|marriott|westin|sheraton|ibis|novotel|citizenm|hoxton|ハイアット)/i;
const ADDR = /(\d{1,5}[\-\s]?\d*\s+[A-Za-z].*(street|st\b|road|rd\b|avenue|ave\b|lane|place|way|boulevard|rue|via|calle|straße|strasse)|〒|[都道府県].{1,6}[市区町村郡]|\b[A-Z]{1,2}\d{1,2}[A-Z]?\s?\d[A-Z]{2}\b|\b\d{5}\b.*(paris|tokyo|new york|ny\b)|, (united kingdom|japan|france|italy|spain|germany|usa|united states))/i;

function parseClean(t: string, subjects: string[], today: Date, force?: BookingType): Partial<Booking> {
  const type = force ?? guessType(t + '\n' + subjects.join('\n'));
  const lines = t.split('\n');
  const lineAt = (i: number) => t.slice(0, i).split('\n').length - 1;
  const prevLines = (idx: number, n: number) => {
    const li = lineAt(idx);
    const out: string[] = [];
    for (let j = li - 1; j >= 0 && out.length < n; j--) if (lines[j].trim()) out.push(lines[j]);
    return out;
  };
  // 件名の日付は本文と重なることが多いので、本文だけから。転送日・予約日・期限のそばの日付は外す
  const dates0 = findDates(t, today);
  // 年のない「21 Jan」は、年のある同じ月日（21 January 2027）があればそちらに合わせる
  dates0.forEach((d) => {
    const full = dates0.find((e) => e !== d && e.date.slice(5) === d.date.slice(5) && e.date !== d.date && e.line.includes(e.date.slice(0, 4)));
    if (full && !d.line.includes(d.date.slice(0, 4))) d.date = full.date;
  });
  const dates = dates0.filter((d) => {
    const pre = t.slice(Math.max(t.lastIndexOf('\n', d.index - 1) + 1, d.index - 40), d.index);
    if (NOISE.test(pre)) return false;
    const p = prevLines(d.index, 1)[0] ?? '';
    if (!d.line.slice(0, d.index - (t.lastIndexOf('\n', d.index - 1) + 1)).trim() && p.length <= 40 && NOISE.test(p)) return false;
    return true;
  });
  const out: Partial<Booking> = { type, ...findPrice(t) };
  if (type === 'other' && (t.match(CRUISE) ?? []).length >= 2) {
    const ship = firstMatch(t, /(?:ship(?: name)?|nombre del barco|barco|navire|schiff|nave|船名)\s*[:：]\s*([^\n]{2,50})/i);
    out.title = ship ?? 'Cruise';
  }
  // 本文の予約番号を優先（1行目は件名のことが多い）
  const code = findCode(t.slice(t.indexOf('\n') + 1)) ?? findCode(t);
  if (code) out.code = code;

  // 日付：ラベルの近くを優先（チェックイン・出発・受取 → start、チェックアウト・到着・返却 → end）
  const H = type === 'hotel';
  const START = new RegExp(`(check-?in|チェックイン|체크인|入住|pick-?up|受取|貸出|outbound|往路|乗車|利用日|宿泊日|到着日|date|datum|le |visit${H ? '|arrival|arriv[ée]e|llegada|anreise|arrivo|chegada' : '|出発|depart'})`, 'gi');
  const END = new RegExp(`(check-?out|チェックアウト|체크아웃|退房|返却|drop-?off|return|復路${H ? '|departure|d[ée]part|salida|abreise|partenza|sa[íi]da' : '|arriv'})`, 'gi');
  const lastPos = (re: RegExp, s: string) => { let p = -1; let m: RegExpExecArray | null; re.lastIndex = 0; while ((m = re.exec(s))) p = m.index; return p; };
  const labelOf = (d: { index: number }) => {
    const ls = t.lastIndexOf('\n', d.index - 1) + 1;
    const pre = t.slice(Math.max(ls, d.index - 50), d.index);
    const s = lastPos(START, pre), e = lastPos(END, pre);
    if (s >= 0 || e >= 0) return e > s ? 'end' : 'start';
    // 表のメールは「チェックイン」の下の行に日付が来る。日付が行の先頭なら、上の短い行（項目名）を見る
    if (t.slice(ls, d.index).replace(/[\s(（]*(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?,?/i, '').replace(/[^\p{L}\p{N}]/gu, '').length > 12) return '';
    for (const p of prevLines(d.index, 2)) {
      if (p.length > 40) break;
      const s2 = lastPos(START, p), e2 = lastPos(END, p);
      if (s2 >= 0 || e2 >= 0) return e2 > s2 ? 'end' : 'start';
    }
    return '';
  };
  const lineAfter = (idx: number) => {
    const li = lineAt(idx);
    for (let j = li + 1; j < lines.length && j <= li + 2; j++) if (lines[j].trim()) return lines[j];
    return '';
  };
  const startD = (type === 'hotel' ? dates.find((d) => labelOf(d) === 'start' && /(check-?in|チェックイン|체크인|入住|arrival|宿泊日|anreise|arrivée|llegada|arrivo|chegada)/i.test(d.line + ' ' + (/^\s*(?:\w+,?\s*)?$/.test(t.slice(t.lastIndexOf('\n', d.index - 1) + 1, d.index)) ? prevLines(d.index, 1).join(' ') : ''))) : undefined) ?? dates.find((d) => labelOf(d) === 'start') ?? dates[0];
  const endD = dates.find((d) => d !== startD && labelOf(d) === 'end' && d.date >= (startD?.date ?? '')) ?? (type === 'hotel' || type === 'car' ? dates.find((d) => d.date > (startD?.date ?? '')) : undefined);
  if (startD) {
    out.start = startD.date;
    const tm = findTimes(H ? startD.line + ' ' + lineAfter(startD.index) : startD.line);
    if (tm[0]) out.startTime = tm[0];
    if (tm[1] && type !== 'hotel' && type !== 'car') out.endTime = tm[1];
  }
  if (endD && endD.date !== out.start) {
    out.end = endD.date;
    const tm = findTimes(endD.line);
    if (tm[0]) out.endTime = tm[tm.length > 1 && endD === startD ? 1 : 0];
  }
  // 宿：終わりの日がなければ「2泊」「3 nights」から
  if (H && out.start && !out.end) {
    const n = t.match(/(?<!\d)(\d{1,2})\s*(?:泊|nights?\b|nuits?\b|noches\b|nächte\b|nacht\b|notti\b|noites\b|박|晚)/i);
    if (n && +n[1] > 0 && +n[1] < 60) {
      const x = new Date(out.start + 'T00:00:00Z');
      x.setUTCDate(x.getUTCDate() + +n[1]);
      out.end = x.toISOString().slice(0, 10);
    }
  }
  // 宿のチェックイン時刻：「チェックイン：15:00」のような行
  if (H && !out.startTime) {
    const ci = t.match(/(?:check-?in|チェックイン|체크인|入住)[^\n]{0,30}?(?<!\d)([01]?\d|2[0-3])[:：時]([0-5]\d)\s*(am|pm)?/i);
    if (ci) {
      let h = +ci[1];
      if (ci[3] && /pm/i.test(ci[3]) && h < 12) h += 12;
      out.startTime = `${pad(h)}:${ci[2]}`;
    }
  }
  // 時刻がまだなら、出発・到着の近くから
  if (!out.startTime && !H) {
    const all = findTimes(t);
    if (all[0]) out.startTime = all[0];
    if (all[1] && !out.endTime) out.endTime = all[1];
  }

  // 飛行機の「終わりの日」は到着日だけ（帰りの便の日付を入れない）
  if (type === 'flight' && out.end && out.start && (Date.parse(out.end) - Date.parse(out.start)) / 86400000 > 2) delete out.end;
  if (type === 'flight') {
    const named = namedFlight(t)?.match(/^(\S+) (\d+)$/);
    const fn = t.match(/\b(EZY|EJU|EZS|RYR|WZZ|VLG|BAW)\s?(\d{1,4})\b/) ?? named ?? t.match(FLT_ONE);
    const air = [...t.matchAll(/\(([A-Z]{3})\)|\b([A-Z]{3})\s?(?:→|->|–|-|to|⇒|>)\s?([A-Z]{3})\b|\b([A-Z]{3})[ \t]+[-–→][ \t]+[A-Za-zÀ-ÿ .'\-]{2,30}?[ \t]([A-Z]{3})[ \t]*$/gm)].map((a) => (a[4] ? Object.assign([a[0], undefined, a[4], a[5]], { index: a.index }) : a)) as RegExpMatchArray[];
    const codes: string[] = [];
    const STOP3 = /^(GBP|USD|EUR|JPY|CAD|AUD|PIN|THE|AND|FOR|VIA|NON|TAX|FEE|PNR|REF|SEAT|TSA|FLY|SWA|USA|ALL|NEW|OUT|ONE|TWO|FAQ|EMD|VAT|GST|HST|PST|QST|AIF|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC|JAN|FEB)$/;
    air.forEach((a) => {
      const i0 = a.index ?? 0, i1 = i0 + a[0].length;
      if (a[0].includes('-') && (t[i0 - 1] === '-' || t[i1] === '-')) return; // 電話番号「1-800-I-FLY-SWA」
      [a[1], a[2], a[3]].forEach((c) => c && isAirportCode(c) && !STOP3.test(c) && !codes.includes(c) && codes.push(c));
    });
    // 表の PDF では「東京(羽田) HND 11:25」のようにコードだけ並ぶ
    // コードだけのときは、時刻のある行・出発／到着の行のものを優先（電話番号「1-800-I-FLY-SWA」などを拾わない）
    if (codes.length < 2) {
      const ls = t.split('\n');
      const pick = (keep: (l: string, i: number) => boolean) => {
        ls.forEach((l, i) => {
          if (!keep(l, i)) return;
          for (const m of l.matchAll(/(?<![A-Za-z\-])([A-Z]{3})(?![A-Za-z\-])/g)) if (isAirportCode(m[1]) && !STOP3.test(m[1]) && !codes.includes(m[1])) codes.push(m[1]);
        });
      };
      pick((l) => findTimes(l).length > 0 || /(depart|arriv|出発|到着|from|to\b)/i.test(l));
      if (codes.length < 2) pick((l, i) => findTimes(ls.slice(Math.max(0, i - 1), i + 2).join(' ')).length > 0);
      if (codes.length < 2) pick((l, i) => /^\s*[A-Z]{3}\s*$/.test(l) && findTimes(ls.slice(Math.max(0, i - 2), i + 3).join(' ')).length > 0);
      // 「SJC」「SNA」のようにコードだけの行が2つ続く
      if (codes.length < 2) {
        const ne = ls.map((x) => x.trim()).filter(Boolean);
        const k = ne.findIndex((x, i) => /^[A-Z]{3}$/.test(x) && /^[A-Z]{3}$/.test(ne[i + 1] ?? '') && isAirportCode(x) && isAirportCode(ne[i + 1]) && !STOP3.test(x) && !STOP3.test(ne[i + 1]));
        if (k >= 0) codes.splice(0, codes.length, ne[k], ne[k + 1]);
      }
    }
    if (codes[0]) out.from = codes[0];
    if (codes[1]) out.to = codes[1];
    // コードがなければ「Departure: 12:55 Berlin-Tegel」「出発 羽田」「BERLIN TO AMSTERDAM」の空港名から
    if (!out.to) {
      const pl = flightPlaces(t);
      if (!out.from && pl.from) out.from = pl.from;
      if (pl.to && pl.to !== out.from) out.to = pl.to;
    }
    out.title = fn ? `${fn[1]} ${fn[2]}` : namedFlight(t);
    const seat = firstMatch(t, /(?:seat|座席)\s*[:：]?\s*(\d{1,2}[A-K])/i);
    if (seat) out.seat = seat;
  } else if (type === 'train' || type === 'bus') {
    const route = t.match(/([A-Za-z぀-ヿ一-鿿 .'-]{2,30}?)\s*(?:→|->|⇒|–|to|発.*?)\s*([A-Za-z぀-ヿ一-鿿 .'-]{2,30})/);
    const tidyStop = (x: string) => cleanLine(x).replace(/\s+(dep|arr|departs?|arrives?|ab|an|発|着)\.?$/i, '');
    if (route) ((out.from = tidyStop(route[1])), (out.to = tidyStop(route[2])));
    // 「London St Pancras International  dep 08:31」「Paris Gare du Nord  arr 11:47」／ DB「from *Leiden Centraal, * 22.09.2025 09:57」
    const dep = t.match(/^\s*(\S[^\n]*?\S)\s{2,}(?:dep|departs?|ab|départ|salida|partenza)\.?\s+(\d{1,2}:\d{2})/im) ?? t.match(/^\s*(?:from|von|de|desde|da)\s+\*?([^*,\n]{2,50}?),?\s*\*?,?\s+\d{1,2}\.\d{1,2}\.\d{2,4}\s+(\d{1,2}:\d{2})/im);
    const arr = t.match(/^\s*(\S[^\n]*?\S)\s{2,}(?:arr|arrives?|an|arrivée|llegada|arrivo)\.?\s+(\d{1,2}:\d{2})/im) ?? t.match(/^\s*(?:to|nach|à|a|hasta)\s+\*?([^*,\n]{2,50}?),?\s*\*?,?\s+\d{1,2}\.\d{1,2}\.\d{2,4}\s+(\d{1,2}:\d{2})/im);
    // Trainline 形式：「13:52 Bordeaux St-Jean」…「16:04 Paris Montparnasse」
    const tl = [...t.matchAll(/^\s*(\d{1,2}:\d{2})\s+([A-ZÀ-Ý][^\n\d]{2,40}?)\s*$/gm)];
    if (!(dep && arr) && tl.length >= 2) {
      out.from = cleanLine(tl[0][2]);
      out.to = cleanLine(tl[tl.length - 1][2]);
      out.startTime = tl[0][1].padStart(5, '0');
      out.endTime = tl[tl.length - 1][1].padStart(5, '0');
    }
    if (dep && arr) {
      out.from = cleanLine(dep[1]);
      out.to = cleanLine(arr[1]);
      out.startTime = dep[2].padStart(5, '0');
      out.endTime = arr[2].padStart(5, '0');
    }
    const seat = firstMatch(t, /(?:seat|座席|coach|号車)\s*[:：]?\s*([0-9A-Z\- ]{1,10})/i);
    if (seat) out.seat = seat;
    if (!out.from || !out.to) {
      let f2: string | undefined, t2: string | undefined;
      for (const l of t.split('\n')) {
        const a = !f2 && l.match(/^\s*(?:from|boarding station|von|départ|gare de départ|abfahrtsbahnhof|estación de (?:origen|salida)|stazione di partenza|origen|da|z|出発駅?|乗車駅)\s*[:：]\s*([^,\n]{2,50})/i);
        if (a) f2 = cleanLine(a[1]);
        const b = !t2 && l.match(/^\s*(?:to|nach|arrivée|gare d'arrivée|zielbahnhof|estación de (?:destino|llegada)|stazione di arrivo|destino|a|do|到着駅?|降車駅)\s*[:：]\s*([^,\n]{2,50})/i);
        if (b) t2 = cleanLine(b[1]);
      }
      if (f2 && t2) ((out.from = f2), (out.to = t2));
    }
    const brand = t.match(/\b(eurostar|tgv|ice|avanti|lner|gwr|trenitalia|frecciarossa|renfe|ave|flixbus|national express|megabus)\b/i);
    out.title = brand ? brand[1].replace(/\b\w/g, (c) => c.toUpperCase()) : firstMatch(t, /((?:のぞみ|ひかり|こだま|はやぶさ|さくら|みずほ)\s?\d+号)/);
  } else if (type === 'hotel') {
    // 「ホテル名：〇〇」「Property: 〇〇」のように項目名がついていれば、その後ろだけ
    out.title = hotelName(t, lines, subjects);
    out.from = firstMatch(t, /(?:address|adresse|dirección|indirizzo|住所|所在地)\s*[:：]?\s*([^\n]{5,80})/i);
    const room = firstMatch(t, /(?:room type|部屋タイプ|客室)\s*[:：]?\s*([^\n]{2,40})/i);
    if (room) out.seat = room;
  } else if (type === 'car') {
    out.title = firstMatch(t, /\b(hertz|avis|europcar|sixt|enterprise|budget|トヨタレンタカー|ニッポンレンタカー|オリックスレンタカー|タイムズカー)\b/i);
    out.from = firstMatch(t, /(?:pick-?up (?:location|at)|受取(?:場所|店舗)?|貸出(?:場所|店舗)?)\s*[:：]?\s*([^\n]{3,60})/i);
    out.to = firstMatch(t, /(?:drop-?off (?:location|at)|return (?:location|at)|返却(?:場所|店舗)?)\s*[:：]?\s*([^\n]{3,60})/i);
  } else {
    const addr = firstMatch(t, /(?:address|adresse|dirección|indirizzo|住所|所在地|location|venue|会場|集合場所|meeting point|店舗住所)\s*[:：]\s*([^\n]{4,80})/i);
    if (addr) out.from = addr;
    // 「Reservation for 2 at Dishoom」「Table for 4 at …」→ 店の名前
    const at = firstMatch(t, /(?:reservation|table|booking) for \d+(?: people| guests)? at\s+([^\n,]{2,40})/i);
    if (at) out.title = at;
    // 1行目のそれらしい名前
    const first = t.split('\n').map(cleanLine).find((l) => l.length >= 3 && l.length <= 40 && !/^\d/.test(l));
    if (first && !out.title) out.title = first;
  }
  // キャンセルのお知らせ
  const cx = /(キャンセル(?:が完了|済|しました|を承り|のお知らせ|のご確認|確定)|予約(?:を)?取り?消|ご予約の取消|cancell?ation (?:confirm|notice)|has been cancell?ed|(?:booking|reservation|flight|trip|order) (?:is |was |has been )?cancell?ed|you(?:'ve| have) cancell?ed|confirmation d'annulation|(?:a été|est) annulée?|stornierungsbestätigung|(?:wurde|ist) storniert|(?:ha sido|fue) cancelad[oa]|confirmación de (?:la )?cancelación|(?:è stata|è stato) cancellat[oa]|conferma di cancellazione|取消成功|已取消|예약(?:이)? 취소)/i.exec(t.slice(0, 1500));
  // 「欠航になった場合は…」「If your flight is cancelled…」のような案内文は取消ではない
  if (cx && !/(if|when|in case|should|may|whether|場合|際)\b[^.。\n]{0,60}$/i.test(t.slice(Math.max(0, cx.index - 80), cx.index))) out.cancelled = true;
  Object.keys(out).forEach((k) => (out as any)[k] === undefined && delete (out as any)[k]);
  return out;
}

const tidy = (x?: string) => {
  if (!x) return undefined;
  const v = x.replace(/[■●◆・*]+/g, ' ').replace(/\s+/g, ' ').replace(/^[\s:：\-–—|]+|[\s.。!！:：\-–—|]+$/g, '').trim();
  return v.length >= 2 && v.length <= 70 ? v : undefined;
};
const okName = (x?: string) => !!x && !NOT_NAME.test(x) && !ADDR.test(x) && !/^\d/.test(x) && x.length <= 70;
/** 宿の名前：項目名 → 件名 → 本文の言い回し → チェーン名 → 住所の上の行 → 宿らしい語の行 */
function hotelName(t: string, lines: string[], subjects: string[]): string | undefined {
  const brandOf = (x: string) => BRANDS.find((b) => x.toLowerCase().includes(b));
  const withBrand = (name: string) => {
    if (brandOf(name) || HOTEL_WORD.test(name)) return name;
    const b = LOC_ONLY_BRANDS.find((x) => t.toLowerCase().includes(x));
    return b ? b.replace(/\b\w/g, (c) => c.toUpperCase()) + ' ' + name : name;
  };
  // 1) 項目名：同じ行の「：」の後ろ、または項目名だけの行の次の行
  const LABEL = /^\s*[■●◆・*]*\s*(?:ホテル名|宿泊施設名?|施設名|宿名|宿泊先|ご予約ホテル|ご宿泊ホテル|ホテル|호텔명?|숙소명?|酒店名?称?|飯店名?稱?|hotel name|hotel|property(?: name)?|accommodation|établissement|hôtel|unterkunft|alojamiento|struttura)\s*(?:[:：]\s*(.*))?$/i;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(LABEL);
    if (!m) continue;
    const v = tidy(m[1]) ?? (lines[i].trim().length <= 20 ? tidy(lines.slice(i + 1).find((l) => l.trim())) : undefined);
    if (v && !NOT_NAME.test(v) && !ADDR.test(v)) return withBrand(v);
  }
  // 2) 件名・本文の言い回し
  const PHR = [
    /(?:confirmed|booking|reservation|stay)\s+(?:is confirmed\s+)?(?:at|for)\s+(.+?)(?:\s*(?:is confirmed|has been confirmed|[-–—|(]|$))/i,
    /(?:thank you for choosing|welcome to|your stay at|votre séjour (?:à|au)|ihr aufenthalt im)\s+(.+?)(?:[.!,]|$)/i,
    /(?:your booked (?:house|hotel|property)|ihr gebuchtes (?:haus|hotel))\s+(.+)$/i,
    /[（(【]([^（）()【】]{2,40}(?:ホテル|旅館|イン|INN|荘|館|亭|リゾート|hotel|inn)[^（）()【】]{0,20})[）)】]/i,
    /(?:予約確認|ご予約確認|予約完了|予約確定)[\s:：]*([^\s【】].{1,40})$/,
    /(?:booking confirmation|reservation confirmation)\s*[-–—:]\s*(.+)$/i,
  ];
  for (const src of [...subjects, ...lines.slice(0, 30)]) {
    for (const re of PHR) {
      const v = tidy(src.match(re)?.[1]);
      if (v && okName(v) && !/^(london|paris|tokyo|edinburgh|new york)$/i.test(v) && !/#|\d{5,}/.test(v)) return withBrand(v);
    }
  }
  const body = lines.map((l) => l.trim()).filter(Boolean);
  // 3) チェーン名を含む短い行
  for (const l of body) if (l.length <= 60 && brandOf(l) && okName(l) && !/^(thanks|your|book)/i.test(l)) return l;
  // 4) 住所の行のすぐ上の行
  for (let i = 1; i < body.length; i++) if (ADDR.test(body[i]) && okName(body[i - 1])) return withBrand(body[i - 1]);
  // 5) 民泊：「Entire … hosted by …」の上の行
  for (let i = 1; i < body.length; i++) if (/(hosted by|entire |private room|ホスト)/i.test(body[i]) && okName(body[i - 1])) return body[i - 1];
  // 6) 宿らしい語のある短い行
  for (const l of body) if (l.length <= 50 && HOTEL_WORD.test(l) && okName(l)) return l;
  return undefined;
}

// 便名（BA0007・NH 211・EK 4・EZY805）
const FLT_ONE = /\b((?!JP|GB|US|EU|NO|PM|AM|OR|TO|IN|AT|ON|BY|OF|IS|IT|AS|OK|ID|NR|TV|PC|CO|ST|RD|AV|NY|CA|TX|FL|WA)[A-Z]{2}|[A-Z]\d|\d[A-Z])\s?(\d{1,4})(?![\d,.]\d|\s?(?:LBS?|KG|MILES?|PTS|USD|EUR|GBP|%))\b/;
const FLT_ALL = /\b(EZY|EJU|EZS|RYR|WZZ|VLG|BAW|(?!JP|GB|US|EU|NO|PM|AM)[A-Z]{2}|[A-Z]\d|\d[A-Z])\s?(\d{1,4})\b/g;
const LEG = /^\s*[【\[(（■●]?\s*(outbound|inbound|return(?:ing)?(?: flight)?|depart(?:ing|ure) flight|flight \d+|leg \d+|segment \d+|行き|帰り|往路|復路|往路便|復路便|出発便|第?\d+区間目?|aller|retour|ida|vuelta|hinflug|rückflug)\b/i;

/** 1通のメールに便がいくつもあるとき（往復・乗り継ぎ）、便ごとに分けて読む。1つなら parseBooking と同じ */
export function parseBookings(text: string, today = new Date()): Partial<Booking>[] {
  const sc = schemaBookings(text);
  if (sc.length) return sc;
  text = text.replace(/<<<SCHEMA[\s\S]*?SCHEMA>>>/g, '');
  // 旅行会社のまとめメール：「Flight:」「Hotel:」「Car rental:」の見出しごとに分けて読む
  {
    const SEC: [RegExp, BookingType][] = [[/^\s*(?:flight|flug|vol|vuelo|フライト|航空券)\b[^\n]{0,40}[:：]/i, 'flight'], [/^\s*(?:hotel|lodging|stay|accommodation|ホテル|宿泊)\b[^\n]{0,40}[:：]/i, 'hotel'], [/^\s*(?:car rental|rental car|car hire|mietwagen|レンタカー)\b[^\n]{0,40}[:：]/i, 'car'], [/^\s*(?:train|rail|列車|新幹線)\b[^\n]{0,40}[:：]/i, 'train']];
    const ls = text.replace(/\r/g, '').split('\n');
    const marks = ls.map((l, i) => ({ i, k: SEC.find(([r]) => r.test(l))?.[1] })).filter((x) => x.k) as { i: number; k: BookingType }[];
    if (new Set(marks.map((m) => m.k)).size >= 2) {
      const head = ls.slice(0, marks[0].i).join('\n');
      const code = findCode(head);
      const res = marks.map((m, j) => {
        const part = ls.slice(m.i, marks[j + 1]?.i ?? ls.length).join('\n');
        const b = parseBooking(part, today);
        b.type = m.k;
        if (!b.code && code) b.code = code;
        return b;
      }).filter((b) => b.start);
      if (res.length >= 2) return res;
    }
  }
  const one = parseBooking(text, today);
  if (one.type === 'train' || one.type === 'bus') {
    const legs = timetableLegs(text, today);
    if (legs.length) return legs.map((l, i) => ({ ...one, ...l, ...(i > 0 ? { price: undefined, currency: undefined } : {}) })).map((x) => (Object.keys(x).forEach((k) => (x as any)[k] === undefined && delete (x as any)[k]), x));
    return [one];
  }
  if (one.type !== 'flight') return [one];
  const t0 = text.replace(/\r/g, '').replace(/[０-９Ａ-Ｚａ-ｚ：／－．，＃＄]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, ' ');
  const { body, subjects } = stripForward(t0);
  DATE_CTX = body;
  try {
    return splitFlights(body, subjects, one, today);
  } finally {
    DATE_CTX = null;
  }
}
function splitFlights(body: string, subjects: string[], one: Partial<Booking>, today: Date): Partial<Booking>[] {
  const lines = body.split('\n');
  const near = (i: number) => lines.slice(Math.max(0, i - 2), i + 3).join('\n');
  // 便名らしいもの（近くに空港コードか時刻か「便名・Flight」がある）
  const hits: { line: number; no: string; air: string }[] = [];
  const later: { line: number; no: string; air: string }[] = [];
  lines.forEach((l, i) => {
    for (const m of l.matchAll(FLT_ALL)) {
      const no = `${m[1]}${+m[2]}`;
      // 「T3 11:15」（ターミナルと時刻）は便名ではない
      if (/^[:：]/.test(l.slice((m.index ?? 0) + m[0].length))) continue;
      if (/(terminal|ターミナル|gate|ゲート|seat|座席)\s*$/i.test(l.slice(0, m.index))) continue;
      const ctx = near(i);
      const c = { line: i, no, air: m[1] };
      if (!(/\([A-Z]{3}\)|\b[A-Z]{3}\b\s*(?:→|->|to|-)\s*|[01]?\d[:：][0-5]\d/.test(ctx) || /(便名|flight|vuelo|vol\b|flug)/i.test(ctx))) {
        later.push(c);
        continue;
      }
      if (!hits.some((h) => h.no === no)) hits.push(c);
    }
  });
  // 近くに空港・時刻がなくても、同じ航空会社の便名がほかにあれば便名（表の PDF で列が分かれたとき）
  for (const c of later) if (hits.some((h) => h.air === c.air && h.air.length === 2 && /[A-Z]{2}/.test(h.air)) && !hits.some((h) => h.no === c.no)) hits.push(c);
  // 航空会社コードのない「Flight 1234」だけのメール（往復で2行）
  if (hits.length < 2) {
    const brand = namedFlight(body)?.split(' ')[0] ?? AIRLINES.find(([r]) => new RegExp('(?:^|\\n)\\s*(?:' + r.source + ')\\s*(?:\\n|$)', 'i').test(body))?.[1];
    lines.forEach((l, i) => {
      const l2 = /^\s*(?:flight|vuelo|vol|flug|voo|volo)\s*$/i.test(l) ? l + ' ' + (lines.slice(i + 1, i + 4).find((y) => y.trim()) ?? '') : l;
      const m = l2.match(/\b(?:flight|vuelo|vol|flug|voo|volo)\s*(?:no\.?|number)?\s*#?\s*(\d{2,4})\b(?![:\d])/i);
      if (m && !hits.some((h) => h.no.endsWith(m[1]))) hits.push({ line: i, no: `${brand ?? ''}${m[1]}`, air: brand ?? '' });
    });
    if (hits.length < 2) return [one];
  }
  hits.sort((a, b) => a.line - b.line);
  const hasDate = (i: number) => findDates(lines[i] ?? '', today).length > 0;
  const dateBefore = [1, 2, 3].some((k) => hits[0].line - k >= 0 && hasDate(hits[0].line - k));
  const starts = hits.map((h, k) => {
    if (k === 0) return 0;
    const prev = hits[k - 1].line;
    for (let j = h.line; j > prev; j--) if (LEG.test(lines[j])) {
      // 見出しの行から始める（すぐ前の行が見出しのことも）
      let b = j;
      while (b - 1 > prev && LEG.test(lines[b - 1])) b--;
      return b;
    }
    if (dateBefore) for (let j = h.line - 1; j > prev; j--) if (hasDate(j)) return j;
    // 「IAH / Houston / 11:44 AM / AA 1636 / ORD …」のように出発空港と時刻が便名の上にある表
    // 「Stockholm ARN - London LHR / 18:10 - 19:55 / … SK 533」のように区間の行が便名の上にある
    const ROUTE_L = /\b([A-Z]{3})[ \t]+[-–→][ \t]+[^\n]{0,30}?\b([A-Z]{3})[ \t]*$/;
    let nonEmpty = 0;
    for (let j = h.line - 1; j > prev && nonEmpty < 5; j--) {
      if (!lines[j].trim()) continue;
      nonEmpty++;
      const codeLine = /^\s*[A-Z]{3}\s*$/.test(lines[j]) && isAirportCode(lines[j].trim());
      const routeLine = ROUTE_L.test(lines[j]) && isAirportCode(lines[j].match(ROUTE_L)![1]);
      if ((codeLine || routeLine) && lines.slice(j, h.line + 1).some((x) => findTimes(x).length)) {
        // すぐ上の日付の行もこの便のもの
        let b = j;
        for (let q = j - 1, n = 0; q > prev && n < 2; q--) { if (!lines[q].trim()) continue; n++; if (hasDate(q)) { b = q; break; } }
        return b;
      }
    }
    return h.line;
  });
  const shared = { code: one.code };
  const out = starts.map((st, k) => {
    const seg = lines.slice(st, k + 1 < starts.length ? starts[k + 1] : undefined).join('\n');
    const p = parseClean(seg, [], today, 'flight');
    // 便ごとの日付・時刻：便名の行 → その下 → その上 の順で（予約日や見出しの日付を拾わないように）
    const segEnd = k + 1 < starts.length ? starts[k + 1] : lines.length;
    const hl = hits[k].line;
    const order = [hl, ...Array.from({ length: segEnd - hl - 1 }, (_, i) => hl + 1 + i), ...Array.from({ length: hl - st }, (_, i) => hl - 1 - i)];
    for (const j of order) {
      const ds = findDates(lines[j] ?? '', today).filter((d) => !NOISE.test(lines[j].slice(0, d.index)));
      if (ds.length) { p.start = ds[0].date; break; }
    }
    const dep = order.find((j) => j >= hl && /(depart|dep\.|abflug|départ|salida|partenza|出発|ab\s)/i.test(lines[j] ?? '') && findTimes(lines[j]).length);
    const anyT = order.find((j) => j >= hl && findTimes(lines[j] ?? '').length);
    const above = st < hl ? Array.from({ length: hl - st }, (_, i) => st + i).find((j) => findTimes(lines[j] ?? '').length) : undefined;
    const tj = dep ?? above ?? anyT;
    if (tj != null) p.startTime = findTimes(lines[tj])[0];
    const hn = /^\d+$/.test(hits[k].no) ? null : hits[k].no.match(/^([A-Z0-9]{2,3}?)(\d+)$/);
    if (/^\d+$/.test(hits[k].no) && !p.title) p.title = `Flight ${hits[k].no}`;
    if (hn && (!p.title || +(p.title.match(/(\d+)\s*$/)?.[1] ?? -1) !== +hn[2])) p.title = `${hn[1]} ${hn[2]}`;
    if (above != null) {
      // 上下の空港コード行（出発・到着）／区間の行
      const cs = lines.slice(st, segEnd).map((x) => x.trim()).filter((x) => /^[A-Z]{3}$/.test(x) && isAirportCode(x));
      const rl = lines.slice(st, hl + 1).map((x) => x.match(/\b([A-Z]{3})[ \t]+[-–→][ \t]+[^\n]{0,30}?\b([A-Z]{3})[ \t]*$/)).find((m) => m && isAirportCode(m[1]) && isAirportCode(m[2]));
      if (rl) ((p.from = rl[1]), (p.to = rl[2]));
      else if (cs.length >= 2) ((p.from = cs[0]), (p.to = cs[1]));
      const after = Array.from({ length: segEnd - hl - 1 }, (_, i) => hl + 1 + i).find((j) => findTimes(lines[j] ?? '').length);
      if (after != null) p.endTime = findTimes(lines[after])[0];
    }
    if (!p.code && shared.code) p.code = shared.code;
    if (!p.from || !p.to) {
      const cs = lines.slice(st, segEnd).map((x) => x.trim()).filter((x) => /^[A-Z]{3}$/.test(x) && isAirportCode(x));
      if (cs.length >= 2) ((p.from = cs[0]), (p.to = cs[1]));
    }
    if (k > 0) (delete p.price, delete p.currency);
    else if (one.price != null) ((p.price = one.price), (p.currency = one.currency));
    return p;
  });
  // 表が列ごとに分かれた PDF：空港コード2つと時刻のある行が便の数だけあれば、順に当てる
  const routeRows = lines
    .map((l) => ({ l, cs: [...l.matchAll(/\(([A-Z]{3})\)|(?<![A-Za-z])([A-Z]{3})(?![A-Za-z])/g)].map((m) => m[1] ?? m[2]).filter((c) => isAirportCode(c)), tm: findTimes(l) }))
    .filter((r) => r.cs.length >= 2 && r.tm.length && !hits.some((h) => r.l.replace(/\s/g, '').includes(h.no)));
  if (routeRows.length === out.length)
    out.forEach((p, i) => {
      p.from = routeRows[i].cs[0];
      p.to = routeRows[i].cs[1];
      p.startTime = routeRows[i].tm[0];
    });
  // 日付のない便は前の便と同じ日（乗り継ぎ）
  out.forEach((p, i) => { if (!p.start && i > 0 && out[i - 1].start) p.start = out[i - 1].start; });
  // 便名と日付が読めた便だけ。2便に満たなければ分けずに1つで返す
  if (one.cancelled) out.forEach((p) => (p.cancelled = true));
  const good = out.filter((p) => p.title && p.start);
  good.forEach((p) => { if (p.title?.startsWith('Flight ')) delete p.title; });
  return good.length >= 2 ? good : [one];
}

// 出発・到着の空港（名前 → 3文字コード。コードにできなければ名前のまま）
const DEP_L = /(?:^|\s|\|)(?:departure|departing|departs?|dep\.?|from|abflug|von|départ|salida|partenza|vertrek|odlet|出発地?|搭乗地|出発空港)\s*[:：]\s*(.+)$|^\s*(?:departure|departs?|abflug|départ|salida|出発)\s+(.+)$/i;
const ARR_L = /(?:^|\s|\|)(?:arrival|arriving|arrives?|arr\.?|to|ankunft|nach|arrivée|llegada|arrivo|aankomst|přílet|到着地?|到着空港)\s*[:：]\s*(.+)$|^\s*(?:arrival|arrives?|ankunft|arrivée|llegada|到着)\s+(.+)$/i;
const placeOf = (raw?: string) => {
  if (!raw) return undefined;
  const x = raw
    .replace(/\b\d{1,2}[:：h]\d{2}\s*(?:am|pm|uhr)?\b/gi, ' ')
    .replace(/\(\s*\+\s*\d\s*(?:day)?\s*\)/gi, ' ')
    .replace(/\b\d{1,2}[./]\d{1,2}[./]\d{2,4}\b|\b\d{1,2}\s*[A-Za-z]{3,9}\.?\s*(?:\d{2,4})?\b|20\d{2}年\d{1,2}月\d{1,2}日(?:\([^)]*\))?/g, ' ')
    .replace(/,?\s*terminal.*$|ターミナル.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (x.length < 3) return undefined;
  return airportCode(x) ?? (x.length <= 40 ? x : undefined);
};
function flightPlaces(t: string): { from?: string; to?: string } {
  const lines = t.split('\n');
  let from: string | undefined, to: string | undefined;
  for (const l of lines) {
    if (!from) { const m = l.match(DEP_L); if (m) from = placeOf(m[1] ?? m[2]); continue; }
    if (!to) { const m = l.match(ARR_L); if (m) to = placeOf(m[1] ?? m[2]); }
  }
  if (!from || !to) {
    for (const l of lines) {
      const m = l.match(/^\s*(?:non stop\s+)?([A-Za-zÀ-ÿ'., \-]{3,40}?)\s+(?:to|→|->|nach|à)\s+([A-Za-zÀ-ÿ'., \-]{3,40}?)\s*$/i);
      if (m) {
        const ok = (x: string) => !!airportCode(x) || /^(?:[A-ZÀ-Ý][\wÀ-ÿ'.\-]*\s?){1,4}$/.test(x.trim());
        const a = ok(m[1]) ? placeOf(m[1]) : undefined, b = ok(m[2]) ? placeOf(m[2]) : undefined;
        if (a && b) return { from: a, to: b };
      }
    }
  }
  if (!from || !to) {
    // 文の中の「from Boston to Denver」「de Paris à Lyon」
    const m = t.match(/\b(?:from|de|desde|von)\s+([A-ZÀ-Ý][\wÀ-ÿ .'\-]{1,30}?)\s+(?:to|à|a|hasta|nach)\s+([A-ZÀ-Ý][\wÀ-ÿ .'\-]{1,30}?)(?=\s+(?:on|leaves|departs|at|le|el|am)\b|[,.;\n]|$)/);
    const a = m && airportCode(m[1]), b = m && airportCode(m[2]);
    if (a && b) return { from: a, to: b };
  }
  if (!from || !to) {
    // 表の形：「NYC-KENNEDY」の次の行に「05:25PM」（空港名だけの行と時刻の行が並ぶ）
    const hit: string[] = [];
    lines.forEach((l, i) => {
      const x = l.trim();
      const next = lines.slice(i + 1).find((y) => y.trim()) ?? '';
      if (x.length < 3 || x.length > 40 || /\d/.test(x) || !findTimes(next).length) return;
      const c = airportCode(x);
      if (c && hit[hit.length - 1] !== c) hit.push(c);
    });
    if (hit.length >= 2) return { from: hit[0], to: hit[1] };
  }
  return { from, to };
}

// ドイツ・オーストリア・スイスの鉄道の時刻表（「駅名  28.12.  ab 15:52  19  ICE 943」「駅名  28.12.  an 20:09」）を区間ごとに
const ROW = /^\s*(\S.*?\S)\s{2,}(\d{1,2})\.(\d{1,2})\.(\d{2,4})?\s+(ab|an|dep|arr)\.?\s+(\d{1,2}:\d{2})(.*)$/i;
const PRODUCT = /\b((?:ICE|IC|EC|ECE|EN|NJ|RJX?|RE|RB|IRE|S|U|TGV|THA|ES|FR|Os|R|Ex|Sp|D|EST|WB|FLX)\s?\d{1,5})\b/;
function timetableLegs(text: string, today: Date): Partial<Booking>[] {
  const lines = text.replace(/\r/g, '').split('\n');
  const full = findDates(text, today)[0];
  const baseY = full ? +full.date.slice(0, 4) : today.getFullYear();
  const baseM = full ? +full.date.slice(5, 7) : today.getMonth() + 1;
  const rows = lines.map((l) => l.match(ROW)).filter(Boolean) as RegExpMatchArray[];
  const out: Partial<Booking>[] = [];
  for (let i = 0; i + 1 < rows.length; i++) {
    const a = rows[i], b = rows[i + 1];
    if (!/^(ab|dep)/i.test(a[5]) || !/^(an|arr)/i.test(b[5])) continue;
    const m = +a[3], d = +a[2];
    let y = a[4] ? (+a[4] < 100 ? 2000 + +a[4] : +a[4]) : baseY;
    if (!a[4] && m < baseM - 6) y += 1;
    const pad2 = (n: number) => String(n).padStart(2, '0');
    const prod = a[7].match(PRODUCT)?.[1];
    out.push({ type: 'train', from: a[1].trim(), to: b[1].trim(), start: `${y}-${pad2(m)}-${pad2(d)}`, startTime: a[6].padStart(5, '0'), endTime: b[6].padStart(5, '0'), ...(prod ? { title: prod.replace(/\s+/, ' ') } : {}) });
  }
  // 同じ区間の重複（乗客ごとに同じ表）を消す
  return out.filter((x, i) => out.findIndex((y) => y.start === x.start && y.startTime === x.startTime && y.from === x.from) === i);
}

// メールに埋め込まれた予約データ（schema.org。航空会社・ホテル・予約サイトの多くが入れている）→ そのまま正確に
const SC_TYPE: Record<string, BookingType> = { FlightReservation: 'flight', LodgingReservation: 'hotel', TrainReservation: 'train', BusReservation: 'bus', RentalCarReservation: 'car', FoodEstablishmentReservation: 'food', EventReservation: 'ticket', TaxiReservation: 'other', BoatReservation: 'other' };
export function schemaBookings(text: string): Partial<Booking>[] {
  const m = text.match(/<<<SCHEMA\n([\s\S]*?)\nSCHEMA>>>/);
  if (!m) return [];
  let list: any[] = [];
  try {
    list = JSON.parse(m[1]);
  } catch {
    return [];
  }
  const v = (x: any): string => (typeof x === 'string' ? x : x?.['@value'] ?? x?.name ?? '') || '';
  // 「2027-03-04T20:15:00-08:00」のほか「02-02-2018 18:35」（日-月-年）のように書く会社もある
  const iso = (x: any) => v(x).replace(/^(\d{2})[-.\/](\d{2})[-.\/](\d{4})/, '$3-$2-$1');
  const day = (x: any) => (/^\d{4}-\d{2}-\d{2}/.test(iso(x)) ? iso(x).slice(0, 10) : undefined);
  const hm = (x: any) => (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(iso(x)) ? iso(x).slice(11, 16) : undefined);
  const place = (p: any) => p?.iataCode || p?.name || (typeof p?.address === 'string' ? p.address : p?.address?.addressLocality) || undefined;
  const out: Partial<Booking>[] = [];
  for (const r of list) {
    const type = SC_TYPE[String(r?.['@type'])];
    if (!type) continue;
    const f = r.reservationFor || {};
    const b: Partial<Booking> = { type };
    const code = r.reservationNumber || r.reservationId;
    if (code) b.code = String(code);
    const price = r.totalPrice ?? r.price;
    if (price != null && !isNaN(parseFloat(String(price)))) ((b.price = parseFloat(String(price).replace(/,/g, ''))), (b.currency = r.priceCurrency || undefined));
    if (/cancel/i.test(String(r.reservationStatus || ''))) b.cancelled = true;
    if (type === 'flight') {
      const fnum = String(f.flightNumber ?? '').trim();
      const air = f.airline?.iataCode ?? '';
      const no = (air && fnum.toUpperCase().startsWith(air.toUpperCase()) ? `${air} ${fnum.slice(air.length).trim()}` : `${air} ${fnum}`).trim();
      if (no) b.title = no;
      b.from = place(f.departureAirport);
      b.to = place(f.arrivalAirport);
      b.start = day(f.departureTime);
      b.startTime = hm(f.departureTime);
      b.endTime = hm(f.arrivalTime);
      if (r.airplaneSeat) b.seat = String(r.airplaneSeat);
    } else if (type === 'hotel') {
      b.title = f.name;
      b.from = typeof f.address === 'string' ? f.address : [f.address?.streetAddress, f.address?.addressLocality, f.address?.addressCountry?.name ?? f.address?.addressCountry].filter(Boolean).join(', ') || undefined;
      b.start = day(r.checkinTime ?? r.checkinDate);
      b.startTime = hm(r.checkinTime);
      b.end = day(r.checkoutTime ?? r.checkoutDate);
    } else if (type === 'train' || type === 'bus') {
      b.title = [f.trainCompany?.name ?? f.busCompany?.name ?? f.provider?.name, f.trainNumber ?? f.busNumber].filter(Boolean).join(' ') || undefined;
      b.from = place(f.departureStation ?? f.departureBusStop);
      b.to = place(f.arrivalStation ?? f.arrivalBusStop);
      b.start = day(f.departureTime);
      b.startTime = hm(f.departureTime);
      b.endTime = hm(f.arrivalTime);
      const seat = r.reservedTicket?.ticketedSeat;
      if (seat) b.seat = [seat.seatSection, seat.seatNumber].filter(Boolean).join(' ');
    } else if (r['@type'] === 'BoatReservation' || r['@type'] === 'TaxiReservation') {
      b.title = r['@type'] === 'BoatReservation' ? f.provider?.name ?? 'Ferry' : r.provider?.name ?? 'Taxi';
      b.from = place(f.departureBoatTerminal ?? r.pickupLocation);
      b.to = place(f.arrivalBoatTerminal ?? r.dropoffLocation);
      b.start = day(f.departureTime ?? r.pickupTime);
      b.startTime = hm(f.departureTime ?? r.pickupTime);
      b.endTime = hm(f.arrivalTime);
    } else if (type === 'car') {
      b.title = r.provider?.name ?? f.rentalCompany?.name ?? f.name;
      b.from = place(r.pickupLocation);
      b.to = place(r.dropoffLocation);
      b.start = day(r.pickupTime);
      b.startTime = hm(r.pickupTime);
      b.end = day(r.dropoffTime);
      b.endTime = hm(r.dropoffTime);
    } else {
      b.title = f.name;
      b.from = place(f.location ?? f);
      b.start = day(r.startTime ?? f.startDate);
      b.startTime = hm(r.startTime ?? f.startDate);
    }
    Object.keys(b).forEach((k) => ((b as any)[k] === undefined || (b as any)[k] === '') && delete (b as any)[k]);
    if (b.start) out.push(b);
  }
  // 乗客ごとに同じ便が並ぶので、同じ予定は1つに
  return out.filter((x, i) => out.findIndex((y) => y.type === x.type && y.start === x.start && y.startTime === x.startTime && y.title === x.title && y.from === x.from) === i);
}

// 航空会社の名前 → 2文字コード（「DELTA 670」「United 1234」「全日空 211便」のように名前で書くメール用）
const AIRLINES: [RegExp, string][] = [
  [/delta(?: air lines)?/i, 'DL'], [/united(?: airlines)?/i, 'UA'], [/american(?: airlines)?/i, 'AA'], [/alaska(?: airlines)?/i, 'AS'], [/southwest(?: airlines)?/i, 'WN'], [/jetblue/i, 'B6'],
  [/hawaiian(?: airlines)?/i, 'HA'], [/spirit(?: airlines)?/i, 'NK'], [/frontier(?: airlines)?/i, 'F9'], [/air canada/i, 'AC'], [/westjet/i, 'WS'], [/british airways/i, 'BA'], [/virgin atlantic/i, 'VS'],
  [/lufthansa/i, 'LH'], [/air france/i, 'AF'], [/klm/i, 'KL'], [/iberia/i, 'IB'], [/vueling/i, 'VY'], [/ryanair/i, 'FR'], [/easyjet/i, 'U2'], [/wizz ?air/i, 'W6'], [/norwegian/i, 'DY'], [/\bsas\b|scandinavian/i, 'SK'],
  [/finnair/i, 'AY'], [/swiss/i, 'LX'], [/austrian/i, 'OS'], [/tap(?: air portugal)?/i, 'TP'], [/aer lingus/i, 'EI'], [/turkish airlines/i, 'TK'], [/emirates/i, 'EK'], [/qatar airways/i, 'QR'], [/etihad/i, 'EY'],
  [/singapore airlines/i, 'SQ'], [/cathay pacific/i, 'CX'], [/qantas/i, 'QF'], [/air new zealand/i, 'NZ'], [/latam/i, 'LA'], [/azul/i, 'AD'], [/gol\b/i, 'G3'], [/avianca/i, 'AV'], [/copa airlines/i, 'CM'], [/aeromexico/i, 'AM'],
  [/全日空|全日本空輸|\bana\b/i, 'NH'], [/日本航空|\bjal\b/i, 'JL'], [/ピーチ|peach/i, 'MM'], [/ジェットスター(?:・ジャパン)?|jetstar japan/i, 'GK'], [/スカイマーク|skymark/i, 'BC'], [/zipair/i, 'ZG'],
  [/大韓航空|korean air|대한항공/i, 'KE'], [/アシアナ|asiana|아시아나/i, 'OZ'], [/チャイナエアライン|中華航空|china airlines/i, 'CI'], [/エバー航空|長榮航空|eva air/i, 'BR'], [/china eastern|中国东方|東方航空/i, 'MU'], [/air china|中国国际航空/i, 'CA'],
  [/thai airways/i, 'TG'], [/vietnam airlines/i, 'VN'], [/philippine airlines/i, 'PR'], [/air asia|airasia/i, 'AK'], [/scoot/i, 'TR'], [/cebu pacific/i, '5J'],
];
const AIRLINE_RE = new RegExp('\\b(' + AIRLINES.map(([r]) => r.source).join('|') + ')[ \\t]*(?:flight[ \\t]*|便名?[ \\t]*)?#?[ \\t]*(\\d{1,4})(?![\\d:,.])[ \\t]*便?', 'i');
const airlineCode = (name: string) => AIRLINES.find(([r]) => new RegExp('^(?:' + r.source + ')$', 'i').test(name.trim()))?.[1];
/** 名前で書いた便名（「DELTA 670」、ブランドのあるメールの「Flight # 114」） */
function namedFlight(t: string): string | undefined {
  const m = t.match(AIRLINE_RE);
  if (m) {
    const c = airlineCode(m[1]);
    if (c) return `${c} ${m[2]}`;
  }
  const f = t.match(/\bflight\s*(?:no\.?|number)?\s*\n?\s*#\s*(\d{1,4})\b/i) ?? t.match(/^\s*(?:voo|vuelo|vol|flug|volo)\s*(?:n[º°o]\.?\s*)?#?\s*(\d{1,4})\s*$/im);
  if (f) {
    const brand = AIRLINES.find(([r]) => r.test(t));
    if (brand) return `${brand[1]} ${f[1]}`;
  }
  return undefined;
}
