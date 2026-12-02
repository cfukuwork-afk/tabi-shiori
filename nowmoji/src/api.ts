// サーバーとのやりとり
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LANG } from './i18n';

// 自分のドメイン（tripfold.net）経由を先に使う。sslip.io の住所は携帯回線（4G/5G）の DNS で引けないことがあるため、予備に回す
export const SERVER = process.env.EXPO_PUBLIC_SERVER || 'https://tripfold.net/nowmoji';
export const LEGACY = 'https://nowmoji.160-251-171-249.sslip.io';
let base = SERVER; // 直近につながった方を覚えておく
// 通信：つながらないときは、もう一方の住所で 1 回だけやり直す。
// ただし送信（GET 以外）が時間切れになったときは、サーバーに届いている可能性があるのでやり直さない（同じ投稿が2つにならないように）
async function fetchAny(path: string, init: RequestInit, ms = 20000): Promise<Response> {
  const order = base === SERVER ? [SERVER, LEGACY] : [LEGACY, SERVER];
  const write = (init.method || 'GET') !== 'GET';
  let last: unknown;
  for (const b of order) {
    const ctl = new AbortController();
    let timedOut = false;
    const tm = setTimeout(() => {
      timedOut = true;
      ctl.abort();
    }, ms);
    try {
      const r = await fetch(b + path, { ...init, signal: ctl.signal });
      clearTimeout(tm);
      base = b;
      return r;
    } catch (e) {
      clearTimeout(tm);
      last = e;
      if (write && timedOut) break;
    }
  }
  throw last;
}
const K_AUTH = 'nm.auth.v1';
const K_SYNC = 'nm.sync.v1';

export type User = { id: string; name: string; color: string };
export type Post = { id: string; g: string; from: string; kind: 'kao' | 'art' | 'doodle' | 'stamp'; mood: string | null; kao: string | null; word: string; img: string | null; at: number; fu?: number; re?: { u: string; r: number }[]; rp?: { u: string; t: string; at: number }[] }; // fu：作業中の終わる時刻
export type Group = { id: string; name: string; code: string; owner: string; members: User[]; latest: Record<string, Post>; createdAt: number; muted?: boolean };
export type Sync = { me: User & { lang: string; plus: boolean; quietUntil?: number }; groups: Group[]; blocked: User[]; serverTime: number };

let auth: string | null = null;
export async function loadAuth() {
  if (auth) return auth;
  auth = await AsyncStorage.getItem(K_AUTH).catch(() => null);
  return auth;
}
export const hasAuth = () => !!auth;

export class ApiError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}
async function call<T>(method: string, path: string, body?: unknown, ms?: number): Promise<T> {
  const a = await loadAuth();
  let r: Response;
  try {
    r = await fetchAny(
      path,
      {
        method,
        headers: { 'Content-Type': 'application/json', ...(a ? { Authorization: 'Bearer ' + a } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      },
      ms,
    );
  } catch {
    throw new ApiError(0, 'network');
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(r.status, j?.error || 'server');
  return j as T;
}
async function keep(s: Sync) {
  await AsyncStorage.setItem(K_SYNC, JSON.stringify(s)).catch(() => {});
  return s;
}
export async function cachedSync(): Promise<Sync | null> {
  try {
    const s = await AsyncStorage.getItem(K_SYNC);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}
export async function register(name: string) {
  const r = await call<Sync & { uid: string; token: string }>('POST', '/v1/register', { name, lang: LANG });
  auth = `${r.uid}.${r.token}`;
  await AsyncStorage.setItem(K_AUTH, auth);
  return keep(r);
}
// 機種変更の引き継ぎ：古い端末でコードを発行し、新しい端末で入力する（古い端末はログアウトになる）
export const makeTransfer = () => call<{ code: string; exp: number }>('POST', '/v1/transfer');
export async function claimTransfer(code: string) {
  const r = await call<Sync & { uid: string; token: string }>('POST', '/v1/transfer/claim', { code });
  auth = `${r.uid}.${r.token}`;
  await AsyncStorage.setItem(K_AUTH, auth);
  return keep(r);
}
// 変更を待つ（ロングポーリング）。サーバーは変更があればすぐ、なければ 25 秒で返す
export async function waitChange(v: number): Promise<{ v: number; changed: boolean }> {
  const a = await loadAuth();
  if (!a) throw new ApiError(401, 'auth');
  const r = await fetchAny(`/v1/wait?v=${v}`, { method: 'GET', headers: { Authorization: 'Bearer ' + a } }, 35000);
  if (!r.ok) throw new ApiError(r.status, 'server');
  return r.json();
}
export const sync = async () => keep(await call<Sync>('GET', '/v1/sync'));
export const updateMe = async (b: { name?: string; pushToken?: string | null; plus?: boolean; lang?: string; quietMin?: number }) => keep(await call<Sync>('PUT', '/v1/me', b));
export async function deleteMe() {
  await call('DELETE', '/v1/me');
  await signOutLocal();
}
// この端末のログイン情報だけを消す（サーバーのアカウントは消さない）
export async function signOutLocal() {
  auth = null;
  await AsyncStorage.multiRemove([K_AUTH, K_SYNC]).catch(() => {});
}
export const createGroup = async (name: string) => {
  const r = await call<Sync & { group: Group }>('POST', '/v1/groups', { name });
  await keep(r);
  return r;
};
export const joinGroup = async (code: string) => {
  const r = await call<Sync & { group: Group }>('POST', '/v1/join', { code });
  await keep(r);
  return r;
};
export const inviteInfo = (code: string) => call<{ name: string; count: number; full: boolean; joined: boolean }>('GET', '/v1/invite/' + encodeURIComponent(code));
export const renameGroup = async (g: string, name: string) => keep(await call<Sync>('PATCH', `/v1/groups/${g}`, { name }));
export const leaveGroup = async (g: string) => keep(await call<Sync>('POST', `/v1/groups/${g}/leave`));
// リアクション（サーバーと同じ順番の顔文字8種類。番号で送る）
export const REACTS = ['(≧▽≦)', '(°o°)', '( ´∀`)b', '(๑´ڡ`๑)', '(´；ω；`)', '(っ˘ω˘ς)', '٩(ˊᗜˋ*)و', '(｡•́︿•̀｡)'];
export const react = async (g: string, post: string, r: number) => keep(await call<Sync>('POST', `/v1/groups/${g}/react`, { post, r }));
// ひとこと返信（20文字・投稿した本人にだけ届く。空文字で取り消し）
export const reply = async (g: string, post: string, text: string) => keep(await call<Sync & { post: Post }>('POST', `/v1/groups/${g}/reply`, { post, text }));
export const muteGroup = async (g: string, mute: boolean) => keep(await call<Sync>('POST', `/v1/groups/${g}/mute`, { mute }));
export const post = async (g: string, b: { kind: Post['kind']; mood?: string; kao?: string; word?: string; image?: string; focus?: number }) => {
  // 画像つきは遅い回線（3G・混雑時）でも送り切れるように長めに待つ
  const r = await call<Sync & { post: Post }>('POST', `/v1/groups/${g}/posts`, b, b.image ? 60000 : 20000);
  await keep(r);
  return r;
};
// tz：この端末の時差（分）。カレンダーの点を、この端末の日付で打つため
export const history = (g: string, from: number, to: number) => call<{ posts: Post[]; days: string[]; users: Record<string, User> }>('GET', `/v1/groups/${g}/history?from=${from}&to=${to}&tz=${-new Date().getTimezoneOffset()}`);
export const block = async (uid: string) => keep(await call<Sync>('POST', '/v1/block', { uid }));
export const unblock = async (uid: string) => keep(await call<Sync>('DELETE', '/v1/block/' + uid));
export const report = (b: { post?: string; uid?: string; reason: string }) => call('POST', '/v1/report', b);
// 画像は、いまつながっている方の住所から読む（tripfold.net に届かない回線でも出るように）
export const imgUrl = (p: string | null) => (p ? base + p : '');
export const inviteUrl = (code: string) => `${SERVER}/j/${code}`;
