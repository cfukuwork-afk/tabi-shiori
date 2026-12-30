// 日ごとの天気予報（ノルウェー気象局 MET Norway の Locationforecast：無料・商用可・キー不要。出典の表示とアプリ名の名乗りが条件）
// 最後に取れた予報は保存して圏外でも出す。予報は約9日先まで
// 利用条件：https://api.met.no/doc/TermsOfService（データは CC BY 4.0 / NLOD）
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { Trip, tripRange, todayStr, daysBetween, fetchTO } from './data';
import { AIRPORT_NAME } from './airports';
import { tripCity } from './maps';
import { geocode } from './geo';

export type DayWx = { code: number; max: number; min: number; rain?: number };
export type TripWx = { place: string; days: Record<string, DayWx>; at: number };

const KEY = 'ts.wx.v2'; // v1 は Open-Meteo の予報（形がちがうので読み直す）
const UA = `Tripfold/${Constants.expoConfig?.version ?? '1'} (+https://tripfold.net)`; // MET Norway の条件：アプリ名と連絡先を名乗る
/** 予報の出典（画面と PDF に出す） */
export const WX_CREDIT = 'MET Norway';
export const WX_DAYS = 9;
const FRESH = 3 * 3600 * 1000;
let mem: Record<string, TripWx> | null = null;

async function load() {
  if (mem) return mem;
  try {
    mem = JSON.parse((await AsyncStorage.getItem(KEY)) || '{}');
  } catch {
    mem = {};
  }
  return mem!;
}
const save = () => AsyncStorage.setItem(KEY, JSON.stringify(mem ?? {})).catch(() => {});

/** 旅行先の場所の候補（ホテルの街 → 到着空港 → 予定の場所 → 旅行名） */
export function wxPlaces(trip: Trip): string[] {
  const out: string[] = [];
  const city = tripCity(trip.bookings);
  if (city) out.push(city);
  const hotel = trip.bookings.find((b) => b.type === 'hotel' && b.from);
  if (hotel?.from) out.push(hotel.from);
  const fl = [...trip.bookings].filter((b) => b.type === 'flight' && b.to).sort((a, b) => a.start.localeCompare(b.start))[0];
  if (fl?.to) {
    const name = AIRPORT_NAME[fl.to.trim().toUpperCase()];
    if (name) out.push(name.replace(/\s*(International\s*)?Airport.*$/i, '').replace(/空港.*$/, '') || name);
  }
  trip.bookings.filter((b) => b.from && b.type !== 'flight').forEach((b) => out.push(b.from!));
  out.push(trip.name.replace(/(旅|旅行|週末|弾丸|家族|trip|weekend|\d+泊\d*日?|\d+日間)/gi, '').trim());
  return [...new Set(out.filter((x) => x && x.length >= 2))];
}

async function locate(trip: Trip) {
  if (Platform.OS === 'web') return null;
  for (const q of wxPlaces(trip).slice(0, 4)) {
    const g = await geocode(q, true); // 端末の地図で調べる（タイムゾーンも。日ごとにまとめるのに使う）
    if (g) return { q, ...g };
  }
  return null;
}

/** MET Norway の天気記号 → 天気コード（アイコン用。WMO の番号に寄せる） */
function codeOf(sym?: string): number {
  const x = (sym ?? '').replace(/_(day|night|polartwilight)$/, '');
  if (!x) return 3;
  if (x.includes('thunder')) return 95;
  if (x.includes('snow')) return 71;
  if (x.includes('sleet') || x.includes('rain')) return 61;
  if (x === 'fog') return 45;
  if (x === 'cloudy') return 3;
  if (x === 'partlycloudy') return 2;
  if (x === 'fair') return 1;
  if (x === 'clearsky') return 0;
  return 3;
}
/** その場所の日付（タイムゾーンが分からなければ経度から近い時差で） */
function localDay(iso: string, tz: string | undefined, lng: number): string {
  const t = new Date(iso);
  if (tz) {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(t); } catch {}
  }
  return new Date(t.getTime() + Math.round(lng / 15) * 3600000).toISOString().slice(0, 10);
}
function localHour(iso: string, tz: string | undefined, lng: number): number {
  const t = new Date(iso);
  if (tz) {
    try { return Number(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hourCycle: 'h23' }).format(t)); } catch {}
  }
  return new Date(t.getTime() + Math.round(lng / 15) * 3600000).getUTCHours();
}

/** MET Norway の予報を日ごとにまとめる：最高・最低気温、昼ごろの天気、降水確率の最大（あれば） */
export function metDaily(j: any, tz: string | undefined, lng: number): Record<string, DayWx> {
  const acc: Record<string, { max: number; min: number; sym?: string; symGap: number; rain?: number }> = {};
  for (const ts of j?.properties?.timeseries ?? []) {
    const day = localDay(ts.time, tz, lng), h = localHour(ts.time, tz, lng);
    const d = ts.data ?? {};
    const a = (acc[day] = acc[day] ?? { max: -99, min: 99, symGap: 99 });
    const temps = [d.instant?.details?.air_temperature, d.next_6_hours?.details?.air_temperature_max, d.next_6_hours?.details?.air_temperature_min].filter((x) => typeof x === 'number');
    for (const v of temps) { a.max = Math.max(a.max, v); a.min = Math.min(a.min, v); }
    const sym = d.next_6_hours?.summary?.symbol_code ?? d.next_1_hours?.summary?.symbol_code;
    // 昼（12時）に近い時刻の天気を、その日の天気にする
    const gap = Math.abs((d.next_6_hours ? h + 3 : h) - 12);
    if (sym && gap < a.symGap) { a.sym = sym; a.symGap = gap; }
    const p = d.next_6_hours?.details?.probability_of_precipitation ?? d.next_1_hours?.details?.probability_of_precipitation;
    if (typeof p === 'number') a.rain = Math.max(a.rain ?? 0, Math.round(p));
  }
  const out: Record<string, DayWx> = {};
  for (const [day, a] of Object.entries(acc)) if (a.max > -99) out[day] = { code: codeOf(a.sym), max: Math.round(a.max), min: Math.round(a.min), rain: a.rain };
  return out;
}

/** 旅行の日の予報（約9日先まで）。予報の範囲外なら null */
export async function tripWeather(trip: Trip, force = false): Promise<TripWx | null> {
  const { start, end } = tripRange(trip);
  const today = todayStr();
  if (!start) return null;
  const last = end ?? start;
  if (last < today || daysBetween(today, start) > WX_DAYS) return null;
  const c = await load();
  const hit = c[trip.id];
  if (hit && !force && Date.now() - hit.at < FRESH) return hit;
  const loc = await locate(trip);
  if (!loc) return hit ?? null;
  try {
    // 座標は小数4桁まで（条件。細かすぎると同じ場所でも別に問い合わせることになる）
    const r = await fetchTO(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${loc.lat.toFixed(4)}&lon=${loc.lng.toFixed(4)}`, 15000, { 'User-Agent': UA, Accept: 'application/json' });
    if (!r.ok) return hit ?? null;
    const days = metDaily(await r.json(), loc.tz, loc.lng);
    if (!Object.keys(days).length) return hit ?? null;
    const out: TripWx = { place: loc.q, days, at: Date.now() };
    c[trip.id] = out;
    save();
    return out;
  } catch {
    return hit ?? null;
  }
}

/** 天気コード → アイコンと短い言葉 */
export function wxIcon(code: number): { icon: string; key: 'wxClear' | 'wxPartly' | 'wxCloudy' | 'wxFog' | 'wxRain' | 'wxSnow' | 'wxStorm' } {
  if (code === 0) return { icon: 'sunny-outline', key: 'wxClear' };
  if (code <= 2) return { icon: 'partly-sunny-outline', key: 'wxPartly' };
  if (code === 3) return { icon: 'cloudy-outline', key: 'wxCloudy' };
  if (code <= 48) return { icon: 'cloudy-outline', key: 'wxFog' };
  if (code <= 67 || (code >= 80 && code <= 82)) return { icon: 'rainy-outline', key: 'wxRain' };
  if (code <= 77 || code === 85 || code === 86) return { icon: 'snow-outline', key: 'wxSnow' };
  return { icon: 'thunderstorm-outline', key: 'wxStorm' };
}
