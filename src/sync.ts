// 旅行の共有（共同編集）：サーバーとのやりとり・写真の送受信
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { Trip, normalizeTrip } from './data';
import { fixLocal } from './localpath';

// サーバーから来た旅行を、アプリが落ちない形に（壊れていたら同期しない）
const safe = (x: any): Trip => {
  const t = normalizeTrip(x);
  if (!t) throw new Error('bad trip');
  return t;
};

// 自分のドメイン（tripfold.net）を使う。sslip.io の住所はモバイル回線のDNSで引けないことがあるため、予備に回す
export const SERVER = process.env.EXPO_PUBLIC_TF_SERVER || 'https://tripfold.net';
export const LEGACY = 'https://tripfold.160-251-171-249.sslip.io';
// 公式サイト（Webページへのリンク）
export const SITE = 'https://tripfold.net';
/** 古い住所で保存された写真URLを、今の住所に直す */
export const netUrl = (u: string) => (u.startsWith(LEGACY) ? SERVER + u.slice(LEGACY.length) : u);
/** 返事が来ないまま止まらないよう、ms で打ち切る fetch */
async function fetchT(url: string, init: RequestInit = {}, ms = 20000) {
  const ctl = new AbortController();
  const tm = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctl.signal });
  } finally {
    clearTimeout(tm);
  }
}
/** 今の住所で届かなければ（DNSや回線の問題）、古い住所でもう一度試す。
 *  ただし送信（GET 以外）が時間切れになったときは、届いている可能性があるのでやり直さない（二重に保存しないように） */
export async function fetchServer(path: string, init: RequestInit = {}, ms = 20000) {
  const t0 = Date.now();
  try {
    return await fetchT(SERVER + path, init, ms);
  } catch (e) {
    if (SERVER === LEGACY) throw e;
    const write = (init.method || 'GET').toUpperCase() !== 'GET';
    if (write && Date.now() - t0 >= ms - 50) throw e;
    return await fetchT(LEGACY + path, init, ms);
  }
}
const K_PHOTOS = 'ts.photomap.v1';

/** 共有コードの表示（XXXX-XXXX） */
export const prettyCode = (c: string) => (c.length === 8 ? `${c.slice(0, 4)}-${c.slice(4)}` : c);
export const normCode = (c: string) => c.toUpperCase().replace(/[^0-9A-Z]/g, '');

/* ---------- 写真：サーバーの写真 ⇄ 端末の写真 の対応表（オフラインでも見られるように） ---------- */
let photoMap: Record<string, string> = {};
export async function loadPhotoMap() {
  try {
    photoMap = JSON.parse((await AsyncStorage.getItem(K_PHOTOS)) || '{}');
  } catch {
    photoMap = {};
  }
}
const savePhotoMap = () => AsyncStorage.setItem(K_PHOTOS, JSON.stringify(photoMap)).catch(() => {});
/** サーバーの写真を、端末に保存済みならその場所に置き換える */
export const localPhoto = (u: string) => fixLocal(photoMap[u] ?? photoMap[netUrl(u)] ?? netUrl(u));

const isLocalUri = (u?: string) => !!u && !/^https?:/.test(u) && !u.startsWith('asset:');
const isServerUri = (u?: string) => !!u && (u.startsWith(SERVER) || u.startsWith(LEGACY));

/** 旅行の中の写真すべてに fn をかける */
function mapPhotos(trip: Trip, fn: (u: string) => string): Trip {
  const arr = (a?: string[]) => (a ? a.map(fn) : a);
  return {
    ...trip,
    cover: trip.cover ? fn(trip.cover) : trip.cover,
    bookings: trip.bookings.map((b) => (b.photos ? { ...b, photos: arr(b.photos) } : b)),
    wishes: trip.wishes?.map((w) => (w.photos ? { ...w, photos: arr(w.photos) } : w)),
    journal: trip.journal
      ? Object.fromEntries(Object.entries(trip.journal).map(([d, v]) => [d, v?.photos ? { ...v, photos: arr(v.photos) } : v]))
      : trip.journal,
  };
}
function allPhotos(trip: Trip): string[] {
  const out: string[] = [];
  mapPhotos(trip, (u) => (out.push(u), u));
  return out;
}

async function uploadOne(code: string, uri: string): Promise<string | null> {
  try {
    let body: any;
    if (Platform.OS === 'web') body = await (await fetch(uri)).blob();
    else {
      const { File } = require('expo-file-system');
      body = new File(fixLocal(uri));
    }
    const ext = uri.toLowerCase().split('?')[0].split('.').pop();
    const type = ext === 'png' ? 'image/png' : ext === 'heic' ? 'image/heic' : 'image/jpeg';
    const r = await fetchServer(`/v1/trips/${code}/photos`, { method: 'POST', headers: { 'Content-Type': type }, body }, 90000);
    if (!r.ok) return null;
    const j = await r.json();
    const url = `${SERVER}${j.path}`;
    photoMap[url] = uri;
    savePhotoMap();
    return url;
  } catch {
    return null;
  }
}

/** 端末にしかない写真をサーバーへ送り、URLに置き換えた旅行を返す（送れなかった写真はそのまま） */
// 無料で共有できる写真の枚数。超えた分は端末の中だけに残す（トリップパス・Plus で全部共有）
let plusOn = false;
export const setSyncPlus = (on: boolean) => (plusOn = on);
export const photoLimited: Record<string, boolean> = {};
async function uploadPhotos(trip: Trip, code: string): Promise<Trip> {
  let local = [...new Set(allPhotos(trip).filter(isLocalUri))];
  if (!local.length) return trip;
  const { FREE_SHARED_PHOTOS, unlocked } = require('./plus') as typeof import('./plus');
  if (!unlocked(trip, plusOn)) {
    const onServer = new Set(allPhotos(trip).filter(isServerUri)).size;
    const room = Math.max(0, FREE_SHARED_PHOTOS - onServer);
    photoLimited[trip.id] = local.length > room;
    local = local.slice(0, room);
  } else photoLimited[trip.id] = false;
  const done: Record<string, string> = {};
  for (const u of local) {
    const url = await uploadOne(code, u);
    if (url) done[u] = url;
  }
  return mapPhotos(trip, (u) => done[u] ?? u);
}

/** 相手が足した写真を端末に保存しておく（電波がなくても見られるように） */
async function downloadPhotos(trip: Trip) {
  if (Platform.OS === 'web') return;
  // 端末の保存が消えていたもの（容量不足で消された等）も、もう一度取り直す
  const gone = (u: string) => { try { const { File } = require('expo-file-system'); return !new File(fixLocal(photoMap[u])).exists; } catch { return false; } };
  const need = [...new Set(allPhotos(trip).filter((u) => isServerUri(u) && (!photoMap[u] || gone(u))))];
  if (!need.length) return;
  try {
    const { File, Directory, Paths } = require('expo-file-system');
    const dir = new Directory(Paths.document, 'photos');
    if (!dir.exists) dir.create();
    for (const u of need) {
      try {
        const name = u.split('/').pop()!;
        const dest = new File(dir, `shared-${name}`);
        if (!dest.exists) await File.downloadFileAsync(netUrl(u), dest).catch(() => File.downloadFileAsync(u, dest));
        photoMap[u] = dest.uri;
      } catch {}
    }
    savePhotoMap();
  } catch {}
}

/* ---------- サーバーとのやりとり ---------- */
const strip = (t: Trip) => {
  const { share: _s, myId: _m, pub: _p, bin: _b, ...rest } = t;
  return rest;
};
async function call(path: string, init?: RequestInit) {
  // 電波が弱い・回線の切り替え直後でも止まらないよう打ち切り、届かなければ予備の住所でもう一度
  const r = await fetchServer(path, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } }, 25000);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || `HTTP ${r.status}`), { status: r.status });
  return j;
}

/** 共有を始める：コードを作ってサーバーに置く */
export async function startShare(trip: Trip): Promise<Trip> {
  const res = await call('/v1/share', { method: 'POST', body: JSON.stringify({ trip: strip({ ...trip, bookings: trip.bookings }) }) });
  const code: string = res.code;
  const withPhotos = await uploadPhotos(trip, code);
  const res2 = await call(`/v1/trips/${code}`, { method: 'PUT', body: JSON.stringify({ trip: strip(withPhotos) }) });
  const myId = trip.myId ?? trip.members.find((m) => m.id === 'me')?.id ?? trip.members[0]?.id;
  return { ...(res2.trip as Trip), share: { code, rev: res2.rev, syncedAt: Date.now() }, myId };
}

/** 共有コードで旅行を取りに行く（参加するとき） */
export async function fetchShared(code: string): Promise<{ trip: Trip; rev: number }> {
  const res = await call(`/v1/trips/${normCode(code)}`);
  res.trip = safe(res.trip);
  await downloadPhotos(res.trip);
  return { trip: res.trip, rev: res.rev };
}

/**
 * 1つの旅行をサーバーと合わせる。
 * 手元に送っていない変更があれば送り、なければ新しい版があるかだけ聞く。
 * 戻り値はサーバーの版（変わっていなければ null）
 */
export async function syncTrip(trip: Trip): Promise<{ trip: Trip; rev: number; pushed: boolean } | null> {
  const sh = trip.share;
  if (!sh) return null;
  if (sh.dirty) {
    const up = await uploadPhotos(trip, sh.code);
    const res = await call(`/v1/trips/${sh.code}`, { method: 'PUT', body: JSON.stringify({ trip: strip(up), from: trip.myId ?? '' }) });
    res.trip = safe(res.trip);
    await downloadPhotos(res.trip);
    return { trip: res.trip, rev: res.rev, pushed: true };
  }
  const res = await call(`/v1/trips/${sh.code}?rev=${sh.rev}`);
  if (res.unchanged) return null;
  res.trip = safe(res.trip);
  await downloadPhotos(res.trip);
  return { trip: res.trip, rev: res.rev, pushed: false };
}

/* ---------- みんなのしおり ---------- */
export type PubTrip = { id: string; author?: string; trip: { name: string; nameEn?: string; emoji?: string; days: number; cities: string[]; countries: string[]; note?: string; items: { type: string; title: string; en?: string; tip?: { ja?: string; en?: string }; day: number; time?: string; endDay?: number; endTime?: string; from?: string; to?: string }[] } };
const pubBody = (trip: Trip, author: string, note: string, cities: string[], countries: string[], lang: string) =>
  JSON.stringify({
    author,
    note,
    cities,
    countries,
    lang,
    // 公開するのは種類・名前・日付・時刻・乗り物の出発地と到着地だけ（予約番号・金額・メモ・住所・写真・メンバーは送らない）
    trip: { name: trip.name, emoji: trip.emoji, bookings: trip.bookings.filter((b) => !b.cancelled).map((b) => ({ type: b.type, title: b.title, start: b.start, startTime: b.startTime, end: b.end, endTime: b.endTime, from: b.from, to: b.to })) },
  });
export async function publishTrip(trip: Trip, author: string, note: string, cities: string[], countries: string[], lang: string): Promise<{ id: string; key: string; url: string }> {
  return call('/v1/pub', { method: 'POST', body: pubBody(trip, author, note, cities, countries, lang) });
}
export async function updatePub(trip: Trip, author: string, note: string, cities: string[], countries: string[], lang: string) {
  return call(`/v1/pub/${trip.pub!.id}`, { method: 'PUT', headers: { 'x-pub-key': trip.pub!.key }, body: pubBody(trip, author, note, cities, countries, lang) });
}
export async function unpublishTrip(trip: Trip) {
  return call(`/v1/pub/${trip.pub!.id}`, { method: 'DELETE', headers: { 'x-pub-key': trip.pub!.key } });
}
export async function fetchPub(id: string): Promise<PubTrip> {
  return call(`/v1/pub/${encodeURIComponent(id)}`);
}
export const pubUrl = (id: string) => `${SITE}/t/${id}`;

/** 共有した旅行の通知（支出の追加・入力し終わった・精算のお知らせ）をこの端末で受け取る */
const pushDone = new Set<string>();
export async function registerTripPush(trip: Trip, token: string, lang: string, home: string) {
  const sh = trip.share;
  if (!sh || !trip.myId) return;
  const key = `${sh.code}|${trip.myId}|${token}|${lang}|${home}`;
  if (pushDone.has(key)) return;
  await call(`/v1/trips/${sh.code}/push`, { method: 'POST', body: JSON.stringify({ token, member: trip.myId, lang, home, replace: true }) });
  pushDone.add(key);
}
