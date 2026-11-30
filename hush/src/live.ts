// ロック画面・ダイナミックアイランド・ウィジェットを、今の作業に合わせる（App Store 版だけ。Expo Go・Web では何もしない）
// ・作業中：ライブアクティビティで経過時間（iPhoneが自分で数える）・目標まで・いっしょに作業している人数
// ・ウィジェット：今日の作業時間と、いま作業している人数
// ・目標の時間を決めていれば、届いたときに通知（休けい中は止まり、再開すると残りの分で入れ直す）
import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo-modules-core';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Room, Sync } from './api';
import { t } from './i18n';

const HAS = Platform.OS === 'ios' && !!requireOptionalNativeModule('ExpoWidgets');
let W: any = null;
let L: any = null;
function load() {
  if (!HAS) return false;
  try {
    if (!W) W = require('./widgets/TodayWidget').default;
    if (!L) L = require('./widgets/WorkActivity').default;
    return true;
  } catch {
    return false;
  }
}

const K_GOAL = 'hs.goal.v1';
export const GOALS = [0, 25, 50, 90];
export const loadGoal = async () => Number(await AsyncStorage.getItem(K_GOAL).catch(() => null)) || 0;
export const saveGoal = (m: number) => AsyncStorage.setItem(K_GOAL, String(m)).catch(() => {});

const pad = (n: number) => String(n).padStart(2, '0');
const hm = (ms: number) => {
  const m = Math.floor(ms / 60000);
  return m < 60 ? `${m}${t.min}` : `${Math.floor(m / 60)}${t.h}${m % 60 ? pad(m % 60) + t.min : ''}`;
};
const hms = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}`;
};

let last = '';
/** サーバーとそろえたあとに呼ぶ。room＝いま開いている部屋（なければ最初の部屋） */
export async function syncLive(s: Sync | null, room: Room | null, skew = 0) {
  if (Platform.OS !== 'ios') return;
  const me = s?.me;
  const live = me?.live ?? null;
  const others = room ? room.members.filter((m) => m.id !== me?.id && m.live && !m.live.pausedAt).length : 0;
  const goalMin = live ? await loadGoal() : 0;
  // 休んだ時間を引いた「始めた時刻」。端末の時計とサーバーの時計のずれも直す
  const effStart = live ? live.start + (live.pausedMs || 0) - skew : 0;
  const goalAt = live && goalMin && !live.pausedAt ? effStart + goalMin * 60000 : 0;

  // 目標の通知
  try {
    await Notifications.cancelScheduledNotificationAsync('hush-goal');
    if (goalAt && goalAt > Date.now() + 5000) {
      await Notifications.scheduleNotificationAsync({
        identifier: 'hush-goal',
        content: { title: 'Hush', body: t.goalDone(goalMin), sound: 'default' },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(goalAt) },
      });
    }
  } catch {}

  if (!load()) return;
  const key = JSON.stringify([!!live, effStart, live?.pausedAt ?? 0, live?.what, others, goalAt, room?.name, me?.today, t.todayW]);
  if (key === last) return;
  last = key;
  // ウィジェット（サーバーの「今日」は作業中の分も入っている）
  try {
    const n = room ? room.members.filter((m) => m.live && !m.live.pausedAt).length : 0;
    W.updateSnapshot({ todayLabel: t.todayW, today: hm(me?.today ?? 0), working: n ? t.workingNow(n) : t.nobodyNow, workingN: n, room: room?.name ?? '' });
  } catch {}
  // ライブアクティビティ
  try {
    const inst: any[] = L.getInstances?.() ?? [];
    if (!live) {
      for (const x of inst) await x.end?.('immediate');
      return;
    }
    const props = {
      what: live.what,
      room: room?.name ?? 'Hush',
      start: effStart,
      paused: !!live.pausedAt,
      pausedText: live.pausedAt ? `${t.resting} ${hms(live.pausedAt - live.start - (live.pausedMs || 0))}` : '',
      goalAt,
      goalLabel: t.goalLeft,
      with: others ? t.othersWorking(others) : t.alone,
    };
    // 12時間たったら自動で消える（つけっぱなしで止め忘れたとき）
    const until = new Date(Date.now() + 12 * 3600e3);
    if (inst.length) {
      await inst[0].update(props, until);
      for (const x of inst.slice(1)) await x.end?.('immediate');
    } else {
      L.start(props, 'hush://', until);
    }
  } catch {}
}
