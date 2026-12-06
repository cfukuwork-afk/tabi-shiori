// 匿名の利用記録（1日1回）。続けて使ってくれる人の割合と、有料になった人の割合を見るため
// 送るのは：端末内で作るランダムなID・インストール日・有料プランか・バージョン・言語だけ（位置・氏名・広告IDは送らない）
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { requireOptionalNativeModule } from 'expo';

const APP = 'moodpeek';
const URL = 'https://tripfold.net/v1/u';
const K = 'usage.v1';

const HAS_APP = Platform.OS !== 'web' && !!requireOptionalNativeModule('ExpoApplication');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const Application: any = HAS_APP ? require('expo-application') : null;

const day = (d: Date) => d.toISOString().slice(0, 10);
const rid = () => Array.from({ length: 20 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('');

let sending = false;
async function send(plus: boolean) {
  if (sending || Platform.OS === 'web') return;
  sending = true;
  try {
    const raw = await AsyncStorage.getItem(K).catch(() => null);
    const st = raw ? JSON.parse(raw) : {};
    const today = day(new Date());
    if (st.last === today && st.p === plus) return;
    if (!st.i) st.i = rid();
    if (!st.f) {
      // インストール日（アップデートでは変わらない）。取れないときは初めて記録した日
      let f = today;
      try {
        const at = await Application?.getInstallationTimeAsync?.();
        if (at && !isNaN(+at)) f = day(new Date(at));
      } catch {}
      st.f = f > today ? today : f;
    }
    let lang = 'en';
    try {
      lang = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2).toLowerCase();
    } catch {}
    const r = await fetch(URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ a: APP, i: st.i, f: st.f, p: plus ? 1 : 0, v: String(Application?.nativeApplicationVersion || ''), l: lang }),
    });
    if (r.ok) await AsyncStorage.setItem(K, JSON.stringify({ ...st, last: today, p: plus })).catch(() => {});
  } catch {
  } finally {
    sending = false;
  }
}

/** 有料かどうかがわかってから、起動時と画面に戻ったときに（1日1回まで）送る */
export function useUsage(plus: boolean, known: boolean) {
  useEffect(() => {
    if (!known) return;
    send(plus);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') send(plus);
    });
    return () => sub.remove();
  }, [plus, known]);
}
