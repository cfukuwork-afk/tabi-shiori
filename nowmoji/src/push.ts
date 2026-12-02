// 通知：許可をもらってサーバーに通知先を登録する。届いたらウィジェットを更新する
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import * as BackgroundTask from 'expo-background-task';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { hasAuth, loadAuth, sync, updateMe } from './api';
import { updateWidgets } from './widgetSync';
import { t } from './i18n';

export const BG_TASK = 'nowmoji-background-notification';
export const BG_REFRESH = 'nowmoji-background-refresh';
const K_THEME = 'nm.theme.v1';

// 通知が届いたら（アプリが閉じていても）最新を取ってウィジェットを書きかえる
if (Platform.OS !== 'web') TaskManager.defineTask(BG_TASK, async () => {
  try {
    await loadAuth();
    if (!hasAuth()) return;
    const s = await sync();
    const theme = (await AsyncStorage.getItem(K_THEME).catch(() => null)) || 'paper';
    await updateWidgets(s, theme);
  } catch {}
});

// 通知が届かなかったとき（通知オフ・アプリを上にスワイプして閉じた等）のために、
// iPhoneが許す間隔（15分以上・電池や使い方しだい）で、アプリを開かなくてもウィジェットを更新する
if (Platform.OS !== 'web') TaskManager.defineTask(BG_REFRESH, async () => {
  try {
    await loadAuth();
    if (!hasAuth()) return BackgroundTask.BackgroundTaskResult.Success;
    const s = await sync();
    const theme = (await AsyncStorage.getItem(K_THEME).catch(() => null)) || 'paper';
    await updateWidgets(s, theme);
    await scheduleHourly();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});
export async function registerRefresh() {
  if (Platform.OS !== 'ios') return;
  try {
    const st = await BackgroundTask.getStatusAsync();
    if (st !== BackgroundTask.BackgroundTaskStatus.Available) return;
    if (!(await TaskManager.isTaskRegisteredAsync(BG_REFRESH))) await BackgroundTask.registerTaskAsync(BG_REFRESH, { minimumInterval: 15 });
  } catch {}
}

if (Platform.OS !== 'web') Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

let registered = false;
// 別のアカウントになったら、通知先をもう一度登録し直す
export const resetPush = () => {
  registered = false;
};
export async function registerPush(ask: boolean) {
  if (Platform.OS !== 'ios' || registered) return;
  try {
    Notifications.registerTaskAsync(BG_TASK).catch(() => {});
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted' && ask) status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') return;
    scheduleHourly();
    const projectId = (Constants.expoConfig as any)?.extra?.eas?.projectId;
    const tok = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    if (tok?.data) {
      await updateMe({ pushToken: tok.data });
      registered = true;
    }
  } catch {}
}
// 1時間ごとのお知らせ（7時〜23時の毎正時。0時〜6時は送らない）
const K_HOURLY = 'nm.hourly.v1';
export const HOURS = Array.from({ length: 17 }, (_, i) => i + 7); // 7..23
// 最初はオフ（レビューで「通知が多い」が一番多い不満だったため。設定でオンにした人だけ）
export const hourlyOn = async () => (await AsyncStorage.getItem(K_HOURLY).catch(() => null)) === 'on';
// 通知を一時オフ（1時間・3時間など）。期限はこの端末に保存し、サーバーにも伝えて友だちの通知を静かにしてもらう
const K_QUIET = 'nm.quiet.v1';
export const quietUntil = async () => {
  const v = Number(await AsyncStorage.getItem(K_QUIET).catch(() => null)) || 0;
  return v > Date.now() ? v : 0;
};
export async function setQuiet(min: number) {
  const until = min > 0 ? Date.now() + min * 60e3 : 0;
  await AsyncStorage.setItem(K_QUIET, String(until)).catch(() => {});
  await scheduleHourly();
  return until;
}

export async function scheduleHourly(on?: boolean, words?: { body: string }) {
  if (Platform.OS !== 'ios') return;
  try {
    if (on !== undefined) await AsyncStorage.setItem(K_HOURLY, on ? 'on' : 'off');
    const enabled = on ?? (await hourlyOn());
    const all = await Notifications.getAllScheduledNotificationsAsync();
    const mine = all.filter((n) => n.identifier.startsWith('hourly-') || n.identifier.startsWith('hourskip-'));
    if (!enabled) {
      for (const n of mine) await Notifications.cancelScheduledNotificationAsync(n.identifier);
      return;
    }
    if ((await Notifications.getPermissionsAsync()).status !== 'granted') return;
    // 一時オフの間に鳴る時刻（次の1回だけ）は毎日の通知から外し、明日以降の分を1回ずつの通知で入れておく
    const q = await quietUntil();
    const now = Date.now();
    const nextAt = (h: number) => {
      const d = new Date(now);
      d.setHours(h, 0, 0, 0);
      if (d.getTime() <= now) d.setDate(d.getDate() + 1);
      return d.getTime();
    };
    const skip = new Set(HOURS.filter((h) => q && nextAt(h) < q));
    const want = HOURS.filter((h) => !skip.has(h)).map((h) => `hourly-${h}`);
    if (!skip.size && on === undefined && !words && mine.length === HOURS.length && mine.every((n) => want.includes(n.identifier))) return; // もう入っている
    for (const n of mine) await Notifications.cancelScheduledNotificationAsync(n.identifier);
    const body = words?.body || t.hourlyBody;
    for (const h of HOURS) {
      const content = { title: `${h}:00`, body, sound: undefined, data: { t: 'hourly' } };
      if (!skip.has(h)) {
        await Notifications.scheduleNotificationAsync({ identifier: `hourly-${h}`, content, trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: h, minute: 0 } });
        continue;
      }
      // アプリを開くまで毎日の通知に戻せないので、1週間分を先に入れておく（開いたら毎日の通知に戻す）
      for (let k = 1; k <= 7; k++) {
        await Notifications.scheduleNotificationAsync({ identifier: `hourskip-${k}-${h}`, content, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(nextAt(h) + k * 86400e3) } });
      }
    }
  } catch {}
}

/** 通知の許可の状態：'granted'（オン）/'undetermined'（まだ聞いていない）/'denied'（オフ） */
export async function pushStatus(): Promise<string> {
  if (Platform.OS !== 'ios') return 'granted';
  try {
    return (await Notifications.getPermissionsAsync()).status;
  } catch {
    return 'granted';
  }
}
export const saveTheme = (v: string) => AsyncStorage.setItem(K_THEME, v).catch(() => {});
export const loadTheme = async () => (await AsyncStorage.getItem(K_THEME).catch(() => null)) || 'paper';
