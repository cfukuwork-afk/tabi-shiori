// SkyLab の計算（端末上）
// 天文計算は astronomy-engine（MIT, VSOP87/ELP 系の精密計算）。気象条件はサーバーの /api/sky（3モデルの平均と幅）
// 判定の目安は docs/conditions.md に根拠と一緒に書く。検証前のものは exp=true（実験中）として表示する
import * as A from 'astronomy-engine';

// 予測ロジックの版。判定を変えたら必ず上げる（報告・予測ログに記録し、版ごとに精度を比べる）
export const ENGINE_VERSION = 'sky-1.9.0'; // 1.9.0：6時間先までの層の表も、検証で勝った地域（英国・欧州大陸・北欧北部・日本）で「下層 × 中層（<30/≥30%）× 上層」の表に替えた（H-C14、2026-12-15）。 1.8.0：6時間より先〜3日先の IFS の層の表を、検証で勝った地域（英国・欧州大陸・北欧北部）だけ「下層 × 中層（<30/≥30%）× 上層」の表（B4M）に替えた（H-C13、2026-12-14）。日本は 1.7.0 のまま。 1.7.0：6時間より先〜3日先は、検証で今の表に勝った地域（英国・欧州大陸・北欧北部・日本）だけ、3モデルの表に ECMWF IFS 9km の層の表を1つ足して平均→再較正（H-C11、2026-12-13）。 1.6.0：6時間先までは、検証で今の表に勝った地域だけ「下層＋中層 × 上層」の層の表で晴れ間の確率を出す（H-C6、2026-12-11）。 1.5.0：晴れ間の確率を地域別・モデル別の表で較正（検証地域の近くだけ）。 1.2.0：雨の時間は見えない・予報が割れたら曇り寄り。1.3.0：近くの空港の観測を今〜3時間先に混ぜる。1.4.0：流星群の夜の見える数、極大日の探し方を修正

// 晴れ間の確率の較正表（サーバーが配る。過去の予報と空港観測から作ったもの）。無いときは雲量から素朴に出し、信頼度を下げる
// regional（1.5.0〜）：検証した地域（英国・北欧北部・アラスカ/カナダ・日本）の近く（いちばん近い検証空港から radius_km 以内）では、
// その地域の表を使う。雲量と「晴れ間あり」の関係は地域で違い、英国の表を他の地域に当てると確率がずれるため（2026-12-02 の実験）。
// 各モデル（ECMWF・ICON・GFS）をそれぞれ表で確率にしてから平均し、等張回帰の表（recal）で較正し直す（H-C2）
type Tab = { lo: number; hi: number; n?: number; p: number }[];
type RegLead = { models: Record<string, number[]>; recal: { x: number[]; y: number[] }; fallback: Tab };
export type Calib = {
  by_lead: Record<string, { table: Tab }>;
  regional?: { radius_km: number; regions: Record<string, { stations: Record<string, [number, number]>; by_lead: Record<string, RegLead> }> };
  // 1.6.0〜：当日の層の表。regions にある地域（300km 以内）で、max_lead_h 時間先まで使う。
  // 30 区分 ＝ 上層の区分（high_bins で <30, 30〜70, ≥70%）× 10 + 下層＋中層の雲量（1−(1−低)(1−中)、3モデル平均）の 10% 区分
  // 1.9.0〜：regions3d にある地域は 60 区分の表（番号＝(中層の区分×(上層の区分数)＋上層の区分)×10＋下層の 10% 区分、中層は mid_bins で <30, ≥30%）。
  // regions3d が無い地域・古いアプリは regions（下層＋中層の 30 区分）をそのまま使う
  layered?: { max_lead_h: number; high_bins: number[]; regions: Record<string, number[]>; mid_bins?: number[]; regions3d?: Record<string, number[]> };
  // 1.7.0〜：6時間より先〜3日先の層つきの表（B4L）。3モデルの全雲量の表3つ＋ IFS 9km の「下層＋中層 × 上層」の表1つを平均し、recal で再較正。
  // 使えないとき（地域外・IFS の層がない・モデルが2つ未満）は今の地域の表（regional）に戻る
  // 1.8.0〜：b4m があれば、IFS の表は「下層の10%区分 × 中層（mid_bins）× 上層（high_bins）」（tables の番号＝中層の区分×(上層の区分数)＋上層の区分）。
  // b4m の無い地域・古いアプリは ifs_layered（B4L）をそのまま使う
  ifs_layered?: { min_lead_h: number; max_lead_h: number; regions: Record<string, Record<string, { models: Record<string, number[]>; ifs_layered: { high_bins: number[]; tables: number[][] }; recal: { x: number[]; y: number[] }; b4m?: { models: Record<string, number[]>; ifs_layered_3d: { mid_bins: number[]; high_bins: number[]; tables: number[][] }; recal: { x: number[]; y: number[] } } }>> };
} | null;
export type Conf = 'high' | 'mid' | 'low';
export type Factor = { key: string; v: number }; // 0〜1
const nearestLead = (leads: string[], leadH: number) => {
  const day = Math.max(1, Math.round(leadH / 24));
  return leads.map(Number).sort((a, b) => a - b).reduce((a, b) => (Math.abs(b - day) < Math.abs(a - day) ? b : a));
};
const tabP = (tab: Tab, x: number) => (tab.find((r) => x >= r.lo && x < r.hi) || tab[Math.min(tab.length - 1, Math.floor(x / 10))])?.p;
/** 等張回帰の表（x の昇順）を直線でつなぐ（scikit-learn の IsotonicRegression.predict と同じ） */
function interp(xs: number[], ys: number[], x: number): number {
  if (x <= xs[0]) return ys[0];
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
  let i = 1;
  while (xs[i] < x) i++;
  return xs[i] === xs[i - 1] ? ys[i] : ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / (xs[i] - xs[i - 1]);
}
function regionOf(cal: Calib, lat?: number, lon?: number) {
  const g = regionName(cal, lat, lon);
  return g ? cal!.regional!.regions[g] : null;
}
function regionName(cal: Calib, lat?: number, lon?: number): string | null {
  if (!cal?.regional || lat == null || lon == null) return null;
  let best: string | null = null, bd = Infinity;
  const r = Math.PI / 180;
  for (const [g, reg] of Object.entries(cal.regional.regions)) {
    for (const [lo, la] of Object.values(reg.stations)) {
      const c = Math.sin(lat * r) * Math.sin(la * r) + Math.cos(lat * r) * Math.cos(la * r) * Math.cos((lon - lo) * r);
      const km = 6371 * Math.acos(Math.max(-1, Math.min(1, c)));
      if (km < bd) { bd = km; best = g; }
    }
  }
  return best && bd <= cal.regional.radius_km ? best : null;
}
/** 当日の層の表（1.6.0〜、1.9.0〜 regions3d があれば下層と中層を分けた表）。使えないとき（地域外・6時間より先・層の値がない）は null */
export function pClearLayered(leadH: number, cal: Calib, h: Hour, lat?: number, lon?: number): number | null {
  const L = cal?.layered;
  if (!L || !(leadH < L.max_lead_h)) return null;
  const g = regionName(cal, lat, lon);
  const low = h.cloud_cover_low?.mean, mid = h.cloud_cover_mid?.mean, high = h.cloud_cover_high?.mean;
  if (low == null || mid == null || high == null) return null;
  const t3 = g && L.mid_bins ? L.regions3d?.[g] : undefined;
  if (t3 && t3.length === 10 * (L.mid_bins!.length + 1) * (L.high_bins.length + 1)) {
    let mb = 0, hb = 0;
    while (mb < L.mid_bins!.length && mid >= L.mid_bins![mb]) mb++;
    while (hb < L.high_bins.length && high >= L.high_bins[hb]) hb++;
    const p = t3[(mb * (L.high_bins.length + 1) + hb) * 10 + Math.min(9, Math.max(0, Math.floor(Math.max(0, Math.min(100, low)) / 10)))];
    if (p != null && isFinite(p)) return Math.max(0, Math.min(1, p));
  }
  const tab = g ? L.regions[g] : undefined;
  if (!tab || tab.length !== 10 * (L.high_bins.length + 1)) return null;
  const lm = 100 * (1 - (1 - Math.max(0, Math.min(100, low)) / 100) * (1 - Math.max(0, Math.min(100, mid)) / 100));
  let hb = 0;
  while (hb < L.high_bins.length && high >= L.high_bins[hb]) hb++;
  const p = tab[hb * 10 + Math.min(9, Math.floor(lm / 10))];
  return p != null && isFinite(p) ? Math.max(0, Math.min(1, p)) : null;
}
/** 6時間より先〜3日先の層つきの表（1.7.0〜、H-C11。1.8.0〜 b4m があれば中層を別の区分にした表、H-C13）。使えないときは null */
export function pClearIfsLayered(leadH: number, cal: Calib, h: Hour, lat?: number, lon?: number): number | null {
  const L = cal?.ifs_layered;
  if (!L || !(leadH >= L.min_lead_h && leadH < L.max_lead_h)) return null;
  const g = regionName(cal, lat, lon);
  const byLead = g ? L.regions[g] : undefined;
  const z = h.ifs, by = h.cloud_cover?.by;
  if (!byLead || !z || z.low == null || z.mid == null || z.high == null || !by) return null;
  const T = byLead[String(nearestLead(Object.keys(byLead), leadH))];
  if (!T) return null;
  const bin = (x: number) => Math.min(9, Math.max(0, Math.floor(Math.max(0, Math.min(100, x)) / 10)));
  const M = T.b4m;
  const ps = Object.entries((M || T).models).map(([m, tab]) => (by[m] == null ? null : tab[bin(by[m])])).filter((x): x is number => x != null && isFinite(x));
  if (ps.length < 2) return null;
  let p2: number | undefined;
  if (M) {
    // B4M（1.8.0〜）：下層だけで区分し、中層と上層は別の区分にする
    const D = M.ifs_layered_3d;
    let mb = 0, hb = 0;
    while (mb < D.mid_bins.length && z.mid >= D.mid_bins[mb]) mb++;
    while (hb < D.high_bins.length && z.high >= D.high_bins[hb]) hb++;
    p2 = D.tables[mb * (D.high_bins.length + 1) + hb]?.[bin(z.low)];
  } else {
    const lm = 100 - ((100 - Math.max(0, Math.min(100, z.low))) * (100 - Math.max(0, Math.min(100, z.mid)))) / 100;
    let hb = 0;
    while (hb < T.ifs_layered.high_bins.length && z.high >= T.ifs_layered.high_bins[hb]) hb++;
    p2 = T.ifs_layered.tables[hb]?.[bin(lm)];
  }
  if (p2 == null || !isFinite(p2)) return null;
  ps.push(p2);
  const R = (M || T).recal;
  const p = interp(R.x, R.y, ps.reduce((a, b) => a + b, 0) / ps.length);
  return isFinite(p) ? Math.max(0, Math.min(1, p)) : null;
}
/** 晴れ間の確率。h（その時刻の予報）と地点を渡すと、検証した地域の近くでは地域の表を使う */
export function pClear(cloud: number | null, leadH: number, cal: Calib, h?: Hour | null, lat?: number, lon?: number): { p: number | null; calibrated: boolean } {
  if (cloud == null || !isFinite(cloud)) return { p: null, calibrated: false };
  cloud = Math.max(0, Math.min(100, cloud));
  const reg = regionOf(cal, lat, lon);
  if (reg) {
    const R = reg.by_lead[String(nearestLead(Object.keys(reg.by_lead), leadH))];
    const by = h?.cloud_cover?.by;
    // 雨（雲量を100%に置き換えた時間）や空港の観測を混ぜた時間は、各モデルの値ではなく、置き換えた雲量で表を引く
    const plain = h && by && !(h.obs && h.obs.w > 0) && modelCloud(h) !== 100;
    if (plain) {
      const pl = pClearLayered(leadH, cal, h!, lat, lon);
      if (pl != null) return { p: pl, calibrated: true };
      const pi = pClearIfsLayered(leadH, cal, h!, lat, lon);
      if (pi != null) return { p: pi, calibrated: true };
    }
    if (R && plain) {
      const ps = Object.entries(R.models).map(([m, tab]) => (by![m] == null ? null : tab[Math.min(9, Math.max(0, Math.floor(by![m] / 10)))])).filter((x): x is number => x != null);
      if (ps.length >= 2) return { p: Math.max(0, Math.min(1, interp(R.recal.x, R.recal.y, ps.reduce((a, b) => a + b, 0) / ps.length))), calibrated: true };
    }
    const p = R ? tabP(R.fallback, cloud) : undefined;
    if (p != null && isFinite(p)) return { p: Math.max(0, Math.min(1, p)), calibrated: true };
  }
  const leads = cal ? Object.keys(cal.by_lead) : [];
  if (leads.length) {
    const p = tabP(cal!.by_lead[String(nearestLead(leads, leadH))]?.table || [], cloud);
    if (p != null && isFinite(p)) return { p: Math.max(0, Math.min(1, p)), calibrated: true };
  }
  // 学習での補正がまだないうちは「必ず見える」と言い切らない（雲0%でも見えないことはある）：上限95%
  return { p: Math.max(0, Math.min(0.95, 1 - cloud / 100)), calibrated: false };
}

export type Level = 3 | 2 | 1 | 0 | -1; // 3 良い / 2 まあまあ / 1 見込み薄 / 0 見えない / -1 データなし
export type Hour = {
  t: string;
  cloud_cover: V; cloud_cover_low: V; cloud_cover_mid: V; cloud_cover_high: V;
  precipitation: V; showers: V; visibility: V; temperature_2m: V;
  ifs?: { low: number | null; mid: number | null; high: number | null } | null; // ECMWF IFS 9km の層別の雲量（1.7.0〜、サーバーが別に取る。無いこともある）
  obs?: { c: number; w: number }; // 近くの空港の観測で上書きする雲の量と、その重み（観測の直後は1、3時間で0）
};
/** 近くの空港の最新の観測（METAR）。サーバーが50km以内・2時間以内のものを返す */
export type Obs = { id: string; km: number; at: string; wx: string; cloud: number | null; clearLow: boolean; precip: boolean; fog: boolean; vis_m: number | null };
type V = { mean: number; min: number; max: number; n: number; by?: Record<string, number> } | null; // by：モデルごとの値（雲量だけ、1.5.0〜）
export type SkyData = {
  calibration?: Calib;
  weather: { hours: Hour[]; models: string[] } | null;
  aurora: { overhead: number; visible_max: number; visible_km: number | null; visible_dir: number | null; reach_km: number; observed: string; valid: string } | null;
  kp_forecast: { t: string; kp: number; kind: string; scale: string | null }[] | null;
  obs?: Obs | null;
};
export type Item = {
  key: string;
  level: Level;
  exp: boolean;          // 実験中（精度未検証）
  start?: Date; peak?: Date; end?: Date;
  dir?: number;          // 方位（北=0, 東=90）
  facts: string[];       // 根拠（表示用、言語ごとに組み立て）
  p?: number | null;     // 確率（0〜1）。exp のものは研究段階の推定
  conf?: Conf;           // 信頼度
  factors?: Factor[];    // 内訳（0〜1）
  extra?: any;
};

const obsOf = (lat: number, lon: number) => new A.Observer(lat, lon, 0);
export function sunPos(lat: number, lon: number, d: Date) {
  const o = obsOf(lat, lon);
  const eq = A.Equator(A.Body.Sun, d, o, true, true);
  const h = A.Horizon(d, o, eq.ra, eq.dec, 'normal');
  return { alt: h.altitude, az: h.azimuth };
}
export function moonPos(lat: number, lon: number, d: Date) {
  const o = obsOf(lat, lon);
  const eq = A.Equator(A.Body.Moon, d, o, true, true);
  const h = A.Horizon(d, o, eq.ra, eq.dec, 'normal');
  const ill = A.Illumination(A.Body.Moon, d);
  return { alt: h.altitude, az: h.azimuth, frac: ill.phase_fraction, phase: A.MoonPhase(d) };
}
// 太陽が高度 alt を通る時刻（dir=+1 昇るとき, -1 沈むとき）
function crossing(lat: number, lon: number, dir: 1 | -1, from: Date, alt: number): Date | null {
  const t = A.SearchAltitude(A.Body.Sun, obsOf(lat, lon), dir, from, 1.2, alt);
  return t ? t.date : null;
}

function hourAt(w: SkyData['weather'], d: Date): Hour | null {
  if (!w) return null;
  let best: Hour | null = null, bd = Infinity;
  for (const h of w.hours) {
    const dd = Math.abs(Date.parse(h.t) - d.getTime());
    if (dd < bd) { bd = dd; best = h; }
  }
  return bd <= 45 * 60e3 ? best : null;
}
const m = (v: V) => (v ? v.mean : null);
/** 空が見えるかを決める雲の量（%）。
 *  ・雨が降っている時間は空は見えない（雲の量だけだと、雨でも7割などと出てしまう）
 *  ・予報どうしが大きく割れている（例：40%と100%）ときは、平均ではなく曇り寄りに見る */
export function skyCloud(h: Hour): number | null {
  const base = modelCloud(h);
  // 観測があれば、今〜3時間先は観測を優先して混ぜる
  if (h.obs && h.obs.w > 0) return base == null ? h.obs.c : h.obs.w * h.obs.c + (1 - h.obs.w) * base;
  return base;
}
function modelCloud(h: Hour): number | null {
  const c = h.cloud_cover;
  if (!c) return null;
  const rain = Math.max(m(h.precipitation) ?? 0, m(h.showers) ?? 0);
  const rainMax = Math.max(h.precipitation?.max ?? 0, h.showers?.max ?? 0);
  if (rain >= 0.1 || rainMax >= 0.5) return 100;
  return c.max - c.min > 40 ? (c.mean + c.max) / 2 : c.mean;
}
/** 空港の観測を予報に混ぜる：観測から1時間は観測そのまま、そのあと3時間までに予報へ戻す */
export function applyObs(d: SkyData): SkyData {
  const o = d.obs;
  if (!o || !d.weather) return d;
  const at = Date.parse(o.at);
  if (!isFinite(at)) return d;
  const hours = d.weather.hours.map((h) => {
    const lead = (Date.parse(h.t) - at) / 3600e3;
    if (lead < -1 || lead > 3) return h;
    const w = lead <= 1 ? 1 : Math.max(0, 1 - (lead - 1) / 2);
    const base = modelCloud(h);
    // 雨・雪・霧なら空は見えない。自動の観測の「低い雲なし」は高い雲を見ていないので、予報より少し晴れ寄りに見るだけ
    const c = o.precip || o.fog ? 100 : o.clearLow && (o.cloud ?? 0) === 0 ? (base ?? 50) * 0.6 : o.cloud ?? base;
    return c == null ? h : { ...h, obs: { c, w } };
  });
  return { ...d, weather: { ...d.weather, hours } };
}
/** 観測を言葉にする材料（どの天気か・雲の多さ） */
export function obsKind(o: Obs): { wx: string | null; sky: string | null } {
  const w = o.wx.split(/\s+/).filter((x) => x && !x.startsWith('VC'));
  const has = (re: RegExp) => w.some((x) => re.test(x));
  const wx = has(/TS/) ? 'thunder' : has(/SN|SG|PL/) ? 'snow' : has(/SH/) ? 'showers' : has(/DZ/) ? 'drizzle' : has(/RA/) ? 'rain' : has(/FG/) || (o.vis_m != null && o.vis_m < 1000) ? 'fog' : has(/BR|HZ/) ? 'mist' : null;
  const c = o.cloud;
  const sky = c == null ? null : c === 0 ? (o.clearLow ? 'noLow' : 'clear') : c <= 19 ? 'few' : c <= 44 ? 'partly' : c <= 75 ? 'mostly' : 'overcast';
  return { wx, sky };
}

// 夕焼け・朝焼け（実験）：色づくのは中・上層の雲に低い角度の光が当たるとき。地平線側の低い雲・雨は光を遮る
function glow(kind: 'sunset' | 'sunrise', lat: number, lon: number, w: SkyData['weather'], now: Date): Item | null {
  const dir = kind === 'sunset' ? -1 : 1;
  const t0 = crossing(lat, lon, dir, now, -0.833);
  if (!t0) return null;
  const h = hourAt(w, t0);
  const sp = sunPos(lat, lon, t0);
  const it: Item = { key: kind, level: -1, exp: true, peak: t0, start: new Date(t0.getTime() - 20 * 60e3), end: new Date(t0.getTime() + 25 * 60e3), dir: sp.az, facts: [] };
  if (!h) return it;
  const low = m(h.cloud_cover_low) ?? 0, mid = m(h.cloud_cover_mid) ?? 0, high = m(h.cloud_cover_high) ?? 0, pr = m(h.precipitation) ?? 0, tot = m(h.cloud_cover) ?? 0;
  const upper = Math.max(mid, high);
  if (low >= 70 || pr >= 0.5) it.level = 1;
  else if (tot < 10) it.level = 2; // 雲がほぼない：空は色づくが、雲が焼ける夕焼けにはならない
  else if (upper >= 20 && upper <= 80 && low < 40 && pr < 0.2) it.level = 3;
  else it.level = 2;
  it.extra = { low, mid, high, pr, tot };
  return it;
}

export function goldenBlue(lat: number, lon: number, w: SkyData['weather'], now: Date) {
  // ゴールデンアワー：太陽高度 -4°〜6°、ブルーアワー：-6°〜-4°（写真の分野で広く使われる定義）。2 分刻みで 40 時間先まで調べる
  const out: Item[] = [];
  const kindOf = (alt: number) => (alt >= -4 && alt <= 6 ? 'goldenhour' : alt >= -6 && alt < -4 ? 'bluehour' : null);
  let cur: { key: string; start: Date } | null = null;
  const step = 2 * 60e3, t0 = now.getTime() - 90 * 60e3;
  const close = (end: Date) => {
    if (!cur) return;
    if (end.getTime() > now.getTime()) {
      const mid = new Date((cur.start.getTime() + end.getTime()) / 2);
      const h = hourAt(w, mid);
      const c = h ? skyCloud(h) : null;
      out.push({ key: cur.key, level: c == null ? -1 : c < 40 ? 3 : c < 75 ? 2 : 1, exp: false, start: cur.start, end, peak: mid, dir: sunPos(lat, lon, mid).az, facts: [], extra: { cloud: c } });
    }
    cur = null;
  };
  for (let t = t0; t <= now.getTime() + 40 * 3600e3; t += step) {
    const d = new Date(t), k = kindOf(sunPos(lat, lon, d).alt);
    if (cur && k !== cur.key) close(d);
    if (k && !cur) cur = { key: k, start: d };
  }
  close(new Date(now.getTime() + 40 * 3600e3));
  return out;
}

// 虹（実験）：太陽の反対側、太陽高度 42° 未満で、にわか雨があり、太陽が出ている（低い雲が少ない）時間
export function rainbow(lat: number, lon: number, w: SkyData['weather'], now: Date): Item {
  const it: Item = { key: 'rainbow', level: -1, exp: true, facts: [] };
  if (!w) return it;
  const hits: { t: Date; alt: number; az: number; sh: number; low: number }[] = [];
  for (const h of w.hours) {
    const t = new Date(h.t);
    if (t.getTime() < now.getTime() - 30 * 60e3 || t.getTime() > now.getTime() + 36 * 3600e3) continue;
    const sp = sunPos(lat, lon, t);
    if (sp.alt <= 0 || sp.alt >= 42) continue;
    const sh = Math.max(m(h.showers) ?? 0, m(h.precipitation) ?? 0), low = m(h.cloud_cover_low) ?? 100, tot = m(h.cloud_cover) ?? 100;
    if (sh >= 0.1 && low < 80 && tot < 95) hits.push({ t, alt: sp.alt, az: sp.az, sh, low });
  }
  if (!hits.length) { it.level = 0; return it; }
  const best = hits.reduce((a, b) => (b.sh * (100 - b.low) > a.sh * (100 - a.low) ? b : a));
  it.level = best.low < 50 ? 3 : 2;
  it.peak = best.t; it.start = hits[0].t; it.end = hits[hits.length - 1].t;
  it.dir = (best.az + 180) % 360;
  it.extra = { top: 42 - best.alt, hours: hits.length };
  return it;
}

// 星空・天の川：天文薄明の終わり（太陽 -18°）以降、月が沈んでいるか細いとき、雲が少ない時間
// 月明かりの空の明るさ（Krisciunas & Schaefer 1991, PASP 103:1033。誤差 8〜23%）と
// 肉眼の限界等級（Schaefer 1990 系の換算）。天頂の空で計算。k は大気の減光係数（等級/エアマス）。
// 光害はまだ入れていない（自然の夜空 21.6 等/平方秒角を基準）＝実際の街中では暗く出る。
export function nightSky(lat: number, lon: number, t: Date, k = 0.2) {
  const rad = Math.PI / 180;
  const mp = moonPos(lat, lon, t);
  const nl = (v: number) => 34.08 * Math.exp(20.7233 - 0.92104 * v);
  const B0 = nl(21.6);
  let Bm = 0;
  if (mp.alt > 0) {
    const a = Math.acos(Math.max(-1, Math.min(1, 2 * mp.frac - 1))) / rad; // 位相角（満月 0°）
    const rho = 90 - mp.alt; // 月と天頂の離角
    const X = (z: number) => 1 / Math.sqrt(1 - 0.96 * Math.sin(z * rad) ** 2);
    const I = Math.pow(10, -0.4 * (3.84 + 0.026 * a + 4e-9 * a ** 4));
    const f = Math.pow(10, 5.36) * (1.06 + Math.cos(rho * rad) ** 2) + Math.pow(10, 6.15 - Math.max(rho, 10) / 40);
    Bm = f * I * Math.pow(10, -0.4 * k * X(90 - mp.alt)) * (1 - Math.pow(10, -0.4 * k * X(0)));
  }
  const sb = (20.7233 - Math.log((B0 + Bm) / 34.08)) / 0.92104; // 等/平方秒角
  const nelm = 7.93 - 5 * Math.log10(Math.pow(10, 4.316 - sb / 5) + 1);
  return { sb: Math.round(sb * 100) / 100, nelm: Math.round(nelm * 10) / 10, moonAlt: mp.alt, moonFrac: mp.frac };
}

export function stars(lat: number, lon: number, w: SkyData['weather'], now: Date) {
  const res: { t: Date; cloud: number | null; moonUp: boolean; moonFrac: number }[] = [];
  for (let k = 0; k < 30; k++) {
    const t = new Date(Math.ceil(now.getTime() / 3600e3) * 3600e3 + k * 3600e3);
    if (sunPos(lat, lon, t).alt > -18) continue;
    const mp = moonPos(lat, lon, t);
    const h = hourAt(w, t);
    res.push({ t, cloud: h ? skyCloud(h) : null, moonUp: mp.alt > 0, moonFrac: mp.frac });
  }
  const score = (r: (typeof res)[0]) => (r.cloud == null ? -1 : r.cloud < 20 ? 3 : r.cloud < 50 ? 2 : 1);
  const night = res.filter((r) => r.t.getTime() < now.getTime() + 20 * 3600e3);
  const star: Item = { key: 'stars', level: -1, exp: false, facts: [] };
  const milky: Item = { key: 'milkyway', level: -1, exp: false, facts: [] };
  if (!night.length) { star.level = 0; milky.level = 0; return [star, milky]; }
  const good = night.filter((r) => score(r) >= 2);
  const bestS = night.reduce((a, b) => (score(b) > score(a) ? b : a));
  star.level = score(bestS) as Level; star.peak = bestS.t;
  if (good.length) { star.start = good[0].t; star.end = new Date(good[good.length - 1].t.getTime() + 3600e3); }
  star.extra = { cloud: bestS.cloud, nightHours: night.length, ...(() => { const n = nightSky(lat, lon, bestS.t); return { nelm: n.nelm, sb: n.sb }; })() };
  const dark = night.filter((r) => !r.moonUp || r.moonFrac < 0.15);
  if (!dark.length) { milky.level = 0; milky.extra = { reason: 'moon' }; }
  else {
    const bm = dark.reduce((a, b) => (score(b) > score(a) ? b : a));
    milky.level = score(bm) as Level; milky.peak = bm.t; milky.extra = { cloud: bm.cloud };
    const g = dark.filter((r) => score(r) >= 2);
    if (g.length) { milky.start = g[0].t; milky.end = new Date(g[g.length - 1].t.getTime() + 3600e3); }
  }
  return [star, milky];
}

// オーロラ：今（OVATION は 30〜90 分先までの短時間予報）＋ 今夜の雲・暗さ・Kp 予報
export function aurora(lat: number, lon: number, d: SkyData, now: Date): Item {
  const it: Item = { key: 'aurora', level: -1, exp: false, facts: [] };
  const a = d.aurora;
  const darkNow = sunPos(lat, lon, now).alt < -10;
  const h = hourAt(d.weather, now);
  const cloud = h ? skyCloud(h) : null;
  const tonightKp = (d.kp_forecast || []).filter((k) => Date.parse(k.t) >= now.getTime() - 3 * 3600e3 && Date.parse(k.t) <= now.getTime() + 24 * 3600e3);
  const maxKp = tonightKp.length ? Math.max(...tonightKp.map((k) => k.kp)) : null;
  it.extra = { ovation: a?.visible_max ?? null, overhead: a?.overhead ?? null, km: a?.visible_km, cloud, darkNow, maxKp, valid: a?.valid };
  if (!a) return it;
  it.dir = a.visible_dir ?? undefined;
  if (!darkNow) { it.level = 1; it.extra.waitDark = true; }
  else if (a.visible_max >= 30) it.level = 3;
  else if (a.visible_max >= 10) it.level = 2;
  else if (a.visible_max >= 3) it.level = 1;
  else it.level = 0;
  if (darkNow && it.level > 0 && cloud != null) { if (cloud >= 80) it.level = 1; else if (cloud >= 50 && it.level > 1) it.level = (it.level - 1) as Level; }
  // 次に暗くなる時刻
  if (!darkNow) { const t = crossing(lat, lon, -1, now, -10); if (t) it.start = t; }
  return it;
}

// 月：月齢、次の満月・新月、スーパームーン（満月の地心距離 36 万 km 未満を目安とする。定義は団体により異なる）
export function moonInfo(lat: number, lon: number, now: Date) {
  const mp = moonPos(lat, lon, now);
  const full = A.SearchMoonPhase(180, now, 40)!.date, nw = A.SearchMoonPhase(0, now, 40)!.date;
  const dist = (t: Date) => A.GeoMoon(t).Length() * A.KM_PER_AU;
  const fulls: { t: Date; km: number }[] = [];
  let t = now;
  for (let i = 0; i < 14; i++) { const f = A.SearchMoonPhase(180, t, 40)!.date; fulls.push({ t: f, km: dist(f) }); t = new Date(f.getTime() + 5 * 86400e3); }
  const rise = A.SearchRiseSet(A.Body.Moon, obsOf(lat, lon), 1, now, 1.5)?.date ?? null;
  return { ...mp, full, newMoon: nw, fullKm: dist(full), supermoons: fulls.filter((f) => f.km < 360000), rise };
}

// 流星群：極大は太陽黄経で決まる（IMO 流星群カレンダーの値, J2000）。日付は毎年この計算で出す
export const SHOWERS = [
  { id: 'QUA', ja: 'しぶんぎ座流星群', en: 'Quadrantids', lam: 283.15, zhr: 80, ra: 230, dec: 49.5 },
  { id: 'LYR', ja: 'こと座流星群', en: 'Lyrids', lam: 32.32, zhr: 18, ra: 271, dec: 34 },
  { id: 'ETA', ja: 'みずがめ座η流星群', en: 'Eta Aquariids', lam: 45.5, zhr: 50, ra: 338, dec: -1 },
  { id: 'PER', ja: 'ペルセウス座流星群', en: 'Perseids', lam: 140.0, zhr: 100, ra: 48, dec: 58 },
  { id: 'ORI', ja: 'オリオン座流星群', en: 'Orionids', lam: 208, zhr: 20, ra: 95, dec: 16 },
  { id: 'LEO', ja: 'しし座流星群', en: 'Leonids', lam: 235.27, zhr: 15, ra: 152, dec: 22 },
  { id: 'GEM', ja: 'ふたご座流星群', en: 'Geminids', lam: 262.2, zhr: 150, ra: 112, dec: 33 },
  { id: 'URS', ja: 'こぐま座流星群', en: 'Ursids', lam: 270.7, zhr: 10, ra: 217, dec: 75 },
];
export function meteorShowers(lat: number, lon: number, now: Date) {
  const o = obsOf(lat, lon);
  return SHOWERS.map((s) => {
    // 40 日前から探して、2 日以上前に過ぎていたら翌年の分を探す
    // （astronomy-engine は、探し始めが極大の数日前だと、その年の極大を飛ばして翌年を返すことがあるため、少し前から探す）
    let peak: Date | null = A.SearchSunLongitude(s.lam, new Date(now.getTime() - 40 * 86400e3), 400)?.date ?? null;
    if (peak && peak.getTime() < now.getTime() - 2 * 86400e3) peak = A.SearchSunLongitude(s.lam, new Date(peak.getTime() + 300 * 86400e3), 120)?.date ?? null;
    if (!peak) return null;
    // 極大の夜の、放射点が最も高い時刻（暗い時間のうち）と、そのときの月
    let best = { t: peak, alt: -90 };
    for (let k = -14; k <= 14; k++) {
      const t = new Date(peak.getTime() + k * 3600e3);
      if (sunPos(lat, lon, t).alt > -12) continue;
      const hz = A.Horizon(t, o, s.ra / 15, s.dec, 'normal');
      if (hz.altitude > best.alt) best = { t, alt: hz.altitude };
    }
    const mp = moonPos(lat, lon, best.t);
    // 見える数の目安：ZHR × sin(放射点高度)（限界等級 6.5 等の空での理論値。街明かり・月明かりで減る）
    const rate = best.alt > 0 ? Math.round(s.zhr * Math.sin((best.alt * Math.PI) / 180)) : 0;
    return { ...s, peak, best: best.t, radiantAlt: best.alt, rate, moonFrac: mp.frac, moonUp: mp.alt > 0 };
  }).filter((x): x is NonNullable<typeof x> => !!x).sort((a, b) => a.peak.getTime() - b.peak.getTime());
}

// 流星群の夜：予報のある範囲（〜60 時間）に極大が入るとき、1 時間ごとに「この場所で見える数の目安」を出す
// 見える数 = ZHR × 極大からの減り方 × sin(放射点高度) × 月明かり × 晴れる見込み
export function meteorNight(lat: number, lon: number, w: SkyData['weather'], now: Date, cal: Calib = null): Item | null {
  const o = obsOf(lat, lon);
  const s = meteorShowers(lat, lon, now).find((x) => x.zhr >= 15 && x.peak.getTime() > now.getTime() - 36 * 3600e3 && x.peak.getTime() < now.getTime() + 60 * 3600e3);
  if (!s) return null;
  const hours: { t: Date; rate: number; vis: number | null; cloud: number | null }[] = [];
  const t0 = Math.ceil(now.getTime() / 3600e3) * 3600e3;
  for (let k = 0; k < 48; k++) {
    const t = new Date(t0 + k * 3600e3);
    if (sunPos(lat, lon, t).alt > -12) continue;
    const alt = A.Horizon(t, o, s.ra / 15, s.dec, 'normal').altitude;
    if (alt < 5) continue;
    const days = Math.abs(t.getTime() - s.peak.getTime()) / 86400e3;
    const act = Math.max(0.1, 1 - days / 2.5); // 極大から離れると減る（ふたご座のような幅の広い群でおよそ ±2 日）
    const mp = moonPos(lat, lon, t);
    const moon = mp.alt > 0 ? 1 - 0.6 * mp.frac : 1;
    const rate = s.zhr * act * Math.sin((alt * Math.PI) / 180) * moon;
    const h = hourAt(w, t);
    const cloud = h ? skyCloud(h) : null;
    const pc = pClear(cloud, (t.getTime() - now.getTime()) / 3600e3, cal, h, lat, lon).p;
    hours.push({ t, rate: Math.round(rate), vis: pc == null ? null : Math.round(rate * pc), cloud });
  }
  if (!hours.length) return null;
  const best = [...hours].sort((a, b) => (b.vis ?? b.rate * 0.5) - (a.vis ?? a.rate * 0.5))[0];
  const v = best.vis ?? 0;
  const mp = moonPos(lat, lon, best.t);
  // 開始・終了は「いちばん見える夜」だけにする（2晩ぶんをまとめると 22:00〜22:00 のようになる）
  let i0 = hours.indexOf(best), i1 = i0;
  while (i0 > 0 && hours[i0].t.getTime() - hours[i0 - 1].t.getTime() <= 3600e3) i0--;
  while (i1 < hours.length - 1 && hours[i1 + 1].t.getTime() - hours[i1].t.getTime() <= 3600e3) i1++;
  return {
    key: 'meteor', exp: false, facts: [],
    level: best.vis == null ? -1 : v >= 30 ? 3 : v >= 10 ? 2 : v > 0 ? 1 : 0,
    start: hours[i0].t, peak: best.t, end: new Date(hours[i1].t.getTime() + 3600e3),
    dir: A.Horizon(best.t, o, s.ra / 15, s.dec, 'normal').azimuth,
    extra: { shower: s, rate: best.rate, vis: best.vis, moonDark: mp.alt > 0 ? 1 - mp.frac : 1, hours },
  };
}

// 日食・月食（この先 3 年）
export function eclipses(lat: number, lon: number, now: Date) {
  const out: { kind: 'lunar' | 'solar'; type: string; peak: Date; visible: boolean; obscuration?: number; alt?: number }[] = [];
  const until = now.getTime() + 3 * 365 * 86400e3;
  let le = A.SearchLunarEclipse(now);
  while (le.peak.date.getTime() < until) {
    const mp = moonPos(lat, lon, le.peak.date);
    if (le.kind !== 'penumbral') out.push({ kind: 'lunar', type: le.kind, peak: le.peak.date, visible: mp.alt > 0, alt: mp.alt });
    le = A.NextLunarEclipse(le.peak);
  }
  let se = A.SearchLocalSolarEclipse(now, obsOf(lat, lon));
  while (se.peak.time.date.getTime() < until) {
    out.push({ kind: 'solar', type: se.kind, peak: se.peak.time.date, visible: se.peak.altitude > 0, obscuration: se.obscuration, alt: se.peak.altitude });
    se = A.NextLocalSolarEclipse(se.peak.time, obsOf(lat, lon));
  }
  return out.sort((a, b) => a.peak.getTime() - b.peak.getTime());
}

export function today(lat: number, lon: number, d: SkyData, now = new Date()) {
  const items: Item[] = [];
  const ss = glow('sunset', lat, lon, d.weather, now); if (ss) items.push(ss);
  items.push(rainbow(lat, lon, d.weather, now));
  items.push(...stars(lat, lon, d.weather, now));
  items.push(aurora(lat, lon, d, now));
  const sr = glow('sunrise', lat, lon, d.weather, now); if (sr) items.push(sr);
  const mt = meteorNight(lat, lon, d.weather, now, d.calibration ?? null); if (mt) items.push(mt);
  return items;
}

export function compass(deg: number | undefined, ja: boolean) {
  if (deg == null) return '';
  const J = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'], E = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return (ja ? J : E)[Math.round(deg / 45) % 8];
}

// ---- 確率と内訳を付ける（判定の後段）。exp（研究段階）のものは推定式で、信頼度は低
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export function withProb(items: Item[], lat: number, lon: number, d: SkyData, now = new Date()): Item[] {
  const cal = d.calibration ?? null;
  for (const it of items) {
    // オーロラは「いま見えている」ときは時刻を持たないので、いまの時刻で計算する（以前は％が出ず「—」になっていた）
    const at = it.peak || it.start || (it.key === 'aurora' && it.level > 0 ? now : undefined);
    if (!at) { it.p = it.level === 0 ? 0 : null; it.conf = 'low'; it.factors = []; continue; }
    const h = hourAt(d.weather, at);
    const leadH = Math.max(0, (at.getTime() - now.getTime()) / 3600e3);
    const cloud = h ? skyCloud(h) : null;
    const pc = pClear(cloud, leadH, cal, h, lat, lon);
    const confOf = (base: Conf): Conf => (pc.calibrated ? base : 'low');
    const F: Factor[] = [];
    if (pc.p != null) F.push({ key: 'clear', v: pc.p });
    switch (it.key) {
      case 'stars':
        it.p = pc.p; it.conf = confOf('mid');
        F.push({ key: 'dark', v: 1 });
        break;
      case 'milkyway': {
        if (it.level === 0) { it.p = 0; it.conf = 'mid'; break; }
        const mp = moonPos(lat, lon, at);
        const moonDark = mp.alt <= 0 ? 1 : 1 - mp.frac;
        F.push({ key: 'dark', v: 1 }, { key: 'moon', v: moonDark });
        it.p = pc.p; it.conf = confOf('mid');
        break;
      }
      case 'meteor':
        F.push({ key: 'moon', v: it.extra?.moonDark ?? 1 });
        it.p = it.level === 0 ? 0 : pc.p; it.conf = confOf('mid');
        break;
      case 'goldenhour': case 'bluehour':
        it.p = pc.p; it.conf = confOf('mid');
        break;
      case 'aurora': {
        const a = d.aurora;
        const ov = a ? a.visible_max / 100 : 0; // NOAA OVATION の値（その場所でオーロラが出る確率として配信される値）
        const dark = it.extra?.darkNow ? 1 : 0;
        F.push({ key: 'aurora', v: ov }, { key: 'dark', v: dark });
        it.p = pc.p == null ? null : ov * pc.p * (dark || 1); // 明るい時間は「暗くなったら」の見込みとして出す
        it.conf = pc.calibrated ? 'mid' : 'low';
        break;
      }
      case 'sunset': case 'sunrise': {
        const x = it.extra || {};
        if (x.low == null) { it.p = null; it.conf = 'low'; break; }
        const lowOK = clamp01(1 - x.low / 100), upper = clamp01(Math.max(x.mid ?? 0, x.high ?? 0) / 100), dry = 1 - clamp01(x.pr ?? 0);
        const canvas = clamp01(1 - Math.abs(upper - 0.5) / 0.5); // 中・上層の雲が半分くらいのとき最も色づきやすいとする（研究段階の仮定）
        F.push({ key: 'lowcloud', v: lowOK }, { key: 'canvas', v: canvas });
        it.p = clamp01(lowOK * (0.25 + 0.75 * canvas) * dry); it.conf = 'low';
        break;
      }
      case 'rainbow': {
        if (it.level === 0 || !h) { it.p = it.level === 0 ? 0.02 : null; it.conf = 'low'; break; }
        const sh = Math.max(m(h.showers) ?? 0, m(h.precipitation) ?? 0), low = m(h.cloud_cover_low) ?? 100;
        const pShower = clamp01(sh / 0.5), pSun = 1 - low / 100;
        F.push({ key: 'shower', v: pShower }, { key: 'sun', v: pSun });
        it.p = clamp01(pShower * pSun); it.conf = 'low';
        break;
      }
      default:
        it.p = pc.p; it.conf = confOf('mid');
    }
    it.factors = F;
  }
  return items;
}
