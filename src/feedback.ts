// レビュー依頼と問い合わせ（全アプリ共通の部品。各アプリに同じものを置く）
// レビュー依頼：うまくいった場面で noteGood() を呼ぶ。使い始めて3日以上・5回以上・前に頼んでから120日以上のときだけ
// iPhone 標準のダイアログを頼む。実際に出すかどうかは最後は iOS が決める（1年に3回まで）
// 問い合わせ：本文の下にアプリの版・OS の版・端末の機種・言語を自動で入れる（名前やIDは入れない）
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import * as Device from 'expo-device';
import * as StoreReview from 'expo-store-review';
import { Platform } from 'react-native';

const KEY = 'feedback.review.v1';
const DAY = 86400000;
type Saved = { installed: number; good: number; lastAsk?: number };
let saved: Saved | null = null;

async function load(): Promise<Saved> {
  if (saved) return saved;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : null;
    if (v && typeof v.installed === 'number' && typeof v.good === 'number') saved = v;
  } catch {}
  if (!saved) { saved = { installed: Date.now(), good: 0 }; store(); }
  return saved;
}
function store() { if (saved) AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => {}); }

/** 起動時に呼ぶと「使い始めた日」を記録する（呼ばなくても最初の noteGood で記録される） */
export function feedbackStart() { load().catch(() => {}); }

/** うまくいった場面（保存できた・送れた・クリアした等）で呼ぶ */
export async function noteGood() {
  try {
    const s = await load();
    s.good += 1; store();
    const now = Date.now();
    if (Platform.OS !== 'ios' || s.good < 5 || now - s.installed < 3 * DAY) return;
    if (s.lastAsk && now - s.lastAsk < 120 * DAY) return;
    s.lastAsk = now; store();
    setTimeout(() => { StoreReview.isAvailableAsync().then((ok) => (ok ? StoreReview.requestReview() : undefined)).catch(() => {}); }, 1200);
  } catch {}
}

/** アプリと端末の情報（問い合わせに添える数行） */
export function envLines(app: string, lang: string) {
  const ver = Application.nativeApplicationVersion || '';
  const build = Application.nativeBuildVersion || '';
  return [
    `App: ${app} ${ver}${build ? ` (${build})` : ''}`,
    `OS: ${Device.osName || Platform.OS} ${Device.osVersion || String(Platform.Version)}`,
    `Device: ${Device.modelName || 'unknown'}`,
    `Language: ${lang}`,
  ];
}

/** 問い合わせのメール（本文の下に端末の情報） */
export function contactMailUrl(to: string, app: string, subject: string, head: string, lang: string) {
  const body = ['', '', '------', head, ...envLines(app, lang)].join('\n');
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** 問い合わせフォーム（Web）の URL に端末の情報を付ける（サーバー側が受け取って一緒に保存する） */
export function withEnv(url: string, app: string, lang: string) {
  return `${url}${url.includes('?') ? '&' : '?'}env=${encodeURIComponent(envLines(app, lang).join(' / '))}`;
}
