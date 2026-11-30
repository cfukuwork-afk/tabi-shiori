// ウィジェットに最新の気分を渡す（アプリを開いたとき・通知が届いたとき）
import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import { Asset } from 'expo-asset';
import { Directory, File as FSFile } from 'expo-file-system';
import type { Sync } from './api';
import { SERVER, LEGACY, loadAuth } from './api';
import { hhmm, t } from './i18n';
import { ART, KAO, MOOD_IDS, type MoodId, tint } from './kao';
import type { GroupWidgetProps, WPerson } from './widgets/GroupWidget';
import { getLocales } from 'expo-localization';
// ウィジェットの「5分」はiPhoneの言語で出るので、「前」「ago」なども iPhoneの言語に合わせる
const AGO: Record<string, string[]> = { ja: ['', '前'], en: ['', ' ago'], ko: ['', ' 전'], zh: ['', '前'], es: ['hace ', ''], fr: ['il y a ', ''], de: ['vor ', ''], it: ['', ' fa'], pt: ['há ', ''], nl: ['', ' geleden'], sv: ['för ', ' sedan'] };
const agoWords = () => {
  try {
    return AGO[getLocales()[0]?.languageCode || 'en'] || AGO.en;
  } catch {
    return AGO.en;
  }
};
import type { FriendWidgetProps, FPerson } from './widgets/FriendWidget';

export const widgetsAvailable = Platform.OS === 'ios' && !!requireOptionalNativeModule('ExpoWidgets');
/* eslint-disable @typescript-eslint/no-var-requires */
let GW: any = null;
let FW: any = null;
let dir: string | null = null;
function load() {
  if (!widgetsAvailable) return false;
  if (!GW) {
    GW = require('./widgets/GroupWidget').default;
    FW = require('./widgets/FriendWidget').default;
    dir = require('expo-widgets').widgetsDirectory || null;
  }
  return true;
}

// キャラの絵を共有フォルダへ（1回だけ）
let artReady = false;
async function ensureArt() {
  if (artReady || !dir) return;
  for (const id of MOOD_IDS) {
    const dest = new FSFile(dir, `m_${id}.png`);
    if (dest.exists) continue;
    const a = Asset.fromModule(ART[id]);
    await a.downloadAsync();
    if (a.localUri) new FSFile(a.localUri).copy(dest);
  }
  artReady = true;
}
// 落書き・画像を共有フォルダへ（なければ取ってくる）。途中で切れた・壊れたファイルは使わずに取り直す
const okImage = (f: FSFile) => {
  try {
    if (!f.exists || (f.size ?? 0) < 100) return false;
    const h = f.bytesSync().subarray(0, 3);
    return (h[0] === 0x89 && h[1] === 0x50) || (h[0] === 0xff && h[1] === 0xd8);
  } catch {
    return false;
  }
};
async function remote(path: string) {
  if (!dir) return '';
  const name = 'r_' + path.replace(/^.*\//, '');
  const f = new FSFile(dir, name);
  if (okImage(f)) return f.uri;
  for (const base of [SERVER, LEGACY]) {
    const tmp = new FSFile(dir, name + '.part');
    try {
      if (tmp.exists) tmp.delete();
      if (f.exists) f.delete();
      await FSFile.downloadFileAsync(base + path, tmp);
      if (okImage(tmp)) {
        await tmp.move(f);
        return f.uri;
      }
    } catch {}
    try {
      if (tmp.exists) tmp.delete();
    } catch {}
  }
  return '';
}
// 使わなくなった画像を消す
function cleanup(keep: Set<string>) {
  if (!dir) return;
  try {
    for (const it of new Directory(dir).list()) {
      if (it instanceof FSFile && it.name.startsWith('r_') && (it.name.endsWith('.part') || !keep.has(it.uri))) it.delete();
    }
  } catch {}
}

export const THEMES: Record<string, string> = { paper: '#FFFDF8', night: '#2F3550', lavender: '#EEE8FB', mint: '#E4F4EE', peach: '#FFE9DE', sky: '#E5F0FB' };

export async function updateWidgets(s: Sync | null, theme = 'paper') {
  if (!s || !load()) return;
  try {
    await ensureArt();
  } catch {}
  const used = new Set<string>();
  const person = async (u: { id: string; name: string; color: string }, p: any, me: boolean): Promise<WPerson> => {
    let k = '';
    let img = '';
    if (p) {
      if (p.kind === 'kao') k = p.kao || (p.mood ? KAO[p.mood as MoodId] : '');
      else if (p.kind === 'art' && p.mood) {
        // ロック画面は単色なので、キャラの絵のときも同じ気分の顔文字を持たせる（ホーム画面は絵を使う）
        k = KAO[p.mood as MoodId] || '';
        if (dir) img = new FSFile(dir, `m_${p.mood}.png`).uri;
      }
      else if (p.img) {
        img = await remote(p.img);
        if (img) used.add(img);
      }
    }
    k = k.replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '');
    // まだ気分を送っていない（または画像を読み込めない）ときは「・」だけにせず、待っている顔と一言を出す
    if (!k && !img) return { id: u.id, n: me ? t.you : u.name, c: u.color, bg: tint(u.color), k: '( ˘ω˘ )', img: '', t: '', w: p ? p.word || '' : me ? t.wNoPostMe : t.wNoPost, me, np: !p };
    return { id: u.id, n: me ? t.you : u.name, c: u.color, bg: tint(u.color), k, img, t: p ? hhmm(p.at) : '', w: p?.word || '', me, at: p?.at };
  };
  const groups: GroupWidgetProps['groups'] = {};
  const people: FriendWidgetProps['people'] = {};
  const personOrder: string[] = [];
  for (const g of s.groups) {
    const list: (WPerson & { at: number })[] = [];
    for (const u of g.members) {
      const p = g.latest[u.id];
      const w = await person(u, p, u.id === s.me.id);
      list.push({ ...w, at: p?.at || 0 });
      if (u.id !== s.me.id) {
        const key = `${g.id}_${u.id}`;
        const fp: FPerson = { ...w, g: g.id };
        people[key] = fp;
        personOrder.push(key);
      }
    }
    list.sort((a, b) => b.at - a.at);
    groups[g.id] = { name: g.name, people: list.map(({ at, ...x }) => x) };
  }
  // 1人ウィジェットの「おまかせ」は、いちばん最近送ってきた人
  personOrder.sort((a, b) => {
    const [ga, ua] = a.split('_');
    const [gb, ub] = b.split('_');
    const pa = s.groups.find((x) => x.id === ga)?.latest[ua]?.at || 0;
    const pb = s.groups.find((x) => x.id === gb)?.latest[ub]?.at || 0;
    return pb - pa;
  });
  const order = s.groups.map((g) => g.id);
  const bg = THEMES[theme] || THEMES.paper;
  try {
    GW.updateSnapshot({ groups, order, empty: t.widgetEmpty, hint: t.widgetHint, theme: bg, ago: agoWords() } as GroupWidgetProps);
    FW.updateSnapshot({ people, order: personOrder, empty: t.widgetEmpty, theme: bg, ago: agoWords() } as FriendWidgetProps);
    GW.setConfigurationParameterEnum?.('group', s.groups.map((g) => ({ name: g.name, value: g.id })));
    FW.setConfigurationParameterEnum?.(
      'person',
      personOrder.map((k) => {
        const [gid, uid] = k.split('_');
        const g = s.groups.find((x) => x.id === gid);
        const u = g?.members.find((m) => m.id === uid);
        return { name: `${u?.name || '?'}（${g?.name || ''}）`, value: k };
      }),
    );
  } catch {}
  cleanup(used);
  // ウィジェット自身がサーバーから最新を取りに行けるように、取りに行く先と鍵を共有フォルダに置く（アプリを開かなくても更新される）
  try {
    const auth = await loadAuth();
    if (auth && dir) new FSFile(dir, 'remote.json').write(JSON.stringify({ urls: [SERVER, LEGACY], auth, theme: bg }));
  } catch {}
}

// データを消した・ログインし直したとき：ウィジェットを空にして、ウィジェットが前の鍵で取りに行かないようにする
export async function clearWidgets() {
  if (!load()) return;
  try {
    GW.updateSnapshot({ groups: {}, order: [], empty: t.widgetEmpty, hint: t.widgetHint, theme: THEMES.paper } as GroupWidgetProps);
    FW.updateSnapshot({ people: {}, order: [], empty: t.widgetEmpty, theme: THEMES.paper } as FriendWidgetProps);
  } catch {}
  try {
    if (dir) {
      const f = new FSFile(dir, 'remote.json');
      if (f.exists) f.delete();
    }
  } catch {}
  cleanup(new Set());
}
