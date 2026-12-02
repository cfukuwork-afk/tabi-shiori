// シェンゲン圏の滞在日数（90/180日ルール）の計算
// 「どの日でも、その日を含む過去180日のうち、シェンゲン圏にいた日が90日以内」。入国日と出国日も1日として数える
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Booking, Trip } from './data';
import { AIRPORT_TZ } from './airports';
import { TZ_CC } from './countries';
import { placeIn } from './visited';

/** シェンゲン協定の29か国（2025年1月にブルガリア・ルーマニアが陸路も完全加盟） */
export const SCHENGEN = new Set([
  'AT', 'BE', 'BG', 'HR', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IT', 'LV', 'LI', 'LT', 'LU', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'CH',
  'MC', 'SM', 'VA', // 国境の管理がなく、実質シェンゲン圏として扱われる小国
]);
export const LIMIT = 90;
export const WINDOW = 180;

export type SgMode = 'all' | 'none';
export type SgStay = { id: string; from: string; to: string };
export type SgState = { manual: SgStay[]; mode: Record<string, SgMode> };

const K = 'ts.schengen.v1';
export async function loadSg(): Promise<SgState> {
  try {
    const raw = await AsyncStorage.getItem(K);
    const v = raw ? JSON.parse(raw) : null;
    return { manual: Array.isArray(v?.manual) ? v.manual : [], mode: v?.mode && typeof v.mode === 'object' ? v.mode : {} };
  } catch {
    return { manual: [], mode: {} };
  }
}
export const saveSg = (st: SgState) => AsyncStorage.setItem(K, JSON.stringify(st)).catch(() => {});

/* 日付（タイムゾーンに左右されないよう UTC で数える） */
const ms = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const ds = (t: number) => new Date(t).toISOString().slice(0, 10);
export const addDays = (s: string, n: number) => ds(ms(s) + n * 86400000);
const ok = (s?: string): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
/** a から b まで（両端を含む）の日付。逆順や長すぎる期間は空 */
export function span(a: string, b: string): string[] {
  if (!ok(a) || !ok(b)) return [];
  const n = Math.round((ms(b) - ms(a)) / 86400000);
  if (n < 0 || n > 800) return [];
  return Array.from({ length: n + 1 }, (_, i) => addDays(a, i));
}

const airportCC = (code?: string) => {
  const c = code?.trim().toUpperCase();
  const z = c && /^[A-Z]{3}$/.test(c) ? AIRPORT_TZ[c] : undefined;
  return z ? TZ_CC[z] : undefined;
};
const placeCC = (b: Booking, text?: string) => placeIn(text).cc ?? (b.tz ? TZ_CC[b.tz] : undefined);

/** 旅行の期間（決まっていなければ予定の最初と最後） */
function tripRange(trip: Trip): [string, string] | null {
  const live = trip.bookings.filter((b) => !b.cancelled && ok(b.start));
  const starts = live.map((b) => b.start).sort();
  const ends = live.map((b) => (ok(b.end) ? b.end! : b.start)).sort();
  const a = ok(trip.start) ? trip.start : starts[0];
  const z = ok(trip.end) ? trip.end : ends[ends.length - 1];
  return a && z && a <= z ? [a, z] : null;
}

/**
 * 旅行のうち、シェンゲン圏にいた日。
 * 予定（飛行機・電車・ホテルなど）の場所から日ごとの国を決め、場所の書いていない日は直前の国が続いているとみなす。
 * known=false は場所が1つも分からなかった旅（自動では数えない）
 */
export function tripSgDays(trip: Trip): { days: string[]; known: boolean; range: [string, string] | null } {
  const range = tripRange(trip);
  if (!range) return { days: [], known: false, range };
  const byDay = new Map<string, { any: Set<string>; last?: string }>();
  const at = (d: string) => {
    let v = byDay.get(d);
    if (!v) byDay.set(d, (v = { any: new Set() }));
    return v;
  };
  const live = trip.bookings
    .filter((b) => !b.cancelled && ok(b.start))
    .sort((a, b) => `${a.start}${a.startTime ?? ''}`.localeCompare(`${b.start}${b.startTime ?? ''}`));
  let known = false;
  for (const b of live) {
    if (b.type === 'flight' || b.type === 'train' || b.type === 'bus') {
      const from = b.type === 'flight' ? airportCC(b.from) : placeCC(b, b.from);
      const to = b.type === 'flight' ? airportCC(b.to) : placeCC(b, b.to);
      const day = at(b.start);
      if (from) day.any.add(from);
      // 夜行・長距離の便は着いた日に到着先を入れる
      const arr = ok(b.end) ? b.end! : b.start;
      if (to) {
        at(arr).any.add(to);
        at(arr).last = to;
      }
      if (from || to) known = true;
    } else {
      const cc = placeCC(b, b.from) ?? (b.type !== 'car' ? placeIn(b.title, true).cc : undefined);
      if (!cc) continue;
      known = true;
      const days = b.type === 'hotel' && ok(b.end) ? span(b.start, b.end!) : [b.start];
      days.forEach((d) => {
        at(d).any.add(cc);
        if (!at(d).last) at(d).last = cc;
      });
    }
  }
  if (!known) return { days: [], known, range };
  const out: string[] = [];
  let cur: string | undefined;
  for (const d of span(range[0], range[1])) {
    const v = byDay.get(d);
    const here = v ? [...v.any] : cur ? [cur] : [];
    if (here.some((c) => SCHENGEN.has(c))) out.push(d);
    if (v?.last) cur = v.last;
    else if (v && v.any.size) cur = [...v.any][v.any.size - 1];
  }
  return { days: out, known, range };
}

/** 数える日をすべて集める（旅行の自動計算＋手動の滞在） */
export function collectDays(trips: Trip[], st: SgState): Set<string> {
  const all = new Set<string>();
  for (const tr of trips) {
    const mode = st.mode[tr.id];
    if (mode === 'none') continue;
    if (mode === 'all') {
      const r = tripRange(tr);
      if (r) span(r[0], r[1]).forEach((d) => all.add(d));
      continue;
    }
    tripSgDays(tr).days.forEach((d) => all.add(d));
  }
  st.manual.forEach((m) => span(m.from, m.to).forEach((d) => all.add(d)));
  return all;
}
export const tripAllDays = (trip: Trip) => {
  const r = tripRange(trip);
  return r ? span(r[0], r[1]) : [];
};

/** その日を含む過去180日のうち、シェンゲン圏にいた日数 */
export function usedOn(days: Set<string>, d: string): number {
  let n = 0;
  for (let i = 0; i < WINDOW; i++) if (days.has(addDays(d, -i))) n++;
  return n;
}

/**
 * entry の日に入国して、続けて何日までいられるか（その日が最後の滞在日）。
 * すでに予定に入っている日も含めて数える。入国した日で上限を超えるなら null
 */
export function stayUntil(days: Set<string>, entry: string): { until: string; n: number } | null {
  const sim = new Set(days);
  let last: string | null = null;
  let n = 0;
  for (let i = 0; i < LIMIT + 1; i++) {
    const d = addDays(entry, i);
    sim.add(d);
    if (usedOn(sim, d) > LIMIT) break;
    last = d;
    n++;
  }
  return last ? { until: last, n } : null;
}

/** 予定のままだと90日を超えてしまう最初の日 */
export function firstOver(days: Set<string>): string | null {
  const sorted = [...days].sort();
  for (const d of sorted) if (usedOn(days, d) > LIMIT) return d;
  return null;
}

/** 今日より後で、使える日数が今より増える最初の日（古い滞在が180日の外に出る日） */
export function nextRegain(days: Set<string>, today: string): { date: string; left: number } | null {
  const now = LIMIT - usedOn(days, today);
  for (let i = 1; i <= WINDOW; i++) {
    const d = addDays(today, i);
    const left = LIMIT - usedOn(days, d);
    if (left > now) return { date: d, left };
  }
  return null;
}
