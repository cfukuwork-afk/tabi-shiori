// Moodpeek：親しい人のロック画面に、いまの気分を顔文字で
import './src/push';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { ActivityIndicator, Alert, AppState, Image, useWindowDimensions, KeyboardAvoidingView, Linking, Modal, PanResponder, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Clipboard from 'expo-clipboard';
import * as LocalAuth from 'expo-local-authentication';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { File as FSFile, Paths } from 'expo-file-system';
import Svg, { Path, Circle, Rect, Defs, RadialGradient, Stop } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from './src/api';
import type { Group, Post, Sync, User } from './src/api';
import { feedbackStart, noteGood, withEnv } from './src/feedback';
import { ago, LANG, LANGS, setLang, t, type Lang } from './src/i18n';
import { ART, fitFont, KAO, ltr, MOOD_IDS, type MoodId, tint } from './src/kao';
import { EULA_URL, SKU_MONTH, SKU_YEAR, usePlus, type PlusApi } from './src/plus';
import { AdBanner } from './src/ads';
import { useUsage } from './src/usage';

import { hourlyOn, loadTheme, pushStatus, quietUntil, registerPush, registerRefresh, resetPush, saveTheme, scheduleHourly, setQuiet } from './src/push';
import { THEMES, clearWidgets, updateWidgets } from './src/widgetSync';
import { charCount, graphemes } from './src/chars';

// 画面全体を暗い配色に（ホームと同じ。黒地に白い文字、差し色は黄色）
const C = { bg: '#17151C', card: '#24212B', ink: '#F5F2FA', sub: '#8C8698', line: 'rgba(255,255,255,.09)', accent: '#FFE14D', soft: 'rgba(255,255,255,.08)', danger: '#FF6B6B', onInk: '#141217' };
// ホームの暗い配色（若い人に人気の友だちアプリに多い、黒地に大きな丸と白い文字）
const D = { bg: '#0B0A0F', card: '#1A1820', ink: '#F5F2FA', sub: '#8C8698', line: 'rgba(255,255,255,.08)' };
const FREE_DAYS = 7;
const PENS_FREE = ['#2B2633', '#F27A5E', '#6C9BD2'];
const PENS_PLUS = ['#2B2633', '#F27A5E', '#6C9BD2', '#E8546B', '#F2B233', '#5AA39B', '#7C6BC4', '#C98BB5', '#8C9A5B', '#B08455', '#4FA0B8', '#FFFFFF'];
const WIDTHS = [4, 8, 14];
const K_WGUIDE = 'nm.wguide.v1';
const K_FAV = 'nm.fav.v1';
const K_STY = 'nm.sty.v1';
const K_FOCUS = 'nm.focus.v1';
const K_MYKAO = 'nm.mykao.v1'; // 登録した顔文字
const MYKAO_FREE = 3;
const MYKAO_PLUS = 20;

const LangCtx = React.createContext<(l: Lang) => void>(() => {});
export default function App() {
  const [lng, setLng] = useState<Lang | null>(null);
  useEffect(() => { feedbackStart(); }, []);
  useEffect(() => {
    AsyncStorage.getItem('nm_lang').then((l) => { if (l && LANGS.some((x) => x.id === l)) setLang(l as Lang); setLng(LANG); }).catch(() => setLng(LANG));
  }, []);
  const change = useCallback((l: Lang) => {
    setLang(l);
    AsyncStorage.setItem('nm_lang', l).catch(() => {});
    if (api.hasAuth()) api.updateMe({ lang: l }).catch(() => {});
    hourlyOn().then((on) => { if (on) scheduleHourly(true); }).catch(() => {});
    setLng(l);
  }, []);
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <LangCtx.Provider value={change}>{lng && <Root key={lng} />}</LangCtx.Provider>
      {lng ? <AppLock /> : null}
    </SafeAreaProvider>
  );
}

function Root() {
  const [ready, setReady] = useState(false);
  const [s, setS] = useState<Sync | null>(null);
  const [authed, setAuthed] = useState(false);
  const [theme, setTheme] = useState('paper');
  const pendingCode = useRef<string | null>(null);
  const [joinCode, setJoinCode] = useState<string | null>(null);
  const [focusGroup, setFocusGroup] = useState<string | null>(null);
  // Moodpeek Plus：月額・年額（App Store で承認済み）。広告が消え、グループ・ペン・過去の記録の制限がなくなる
  const plusApi = usePlus();
  useUsage(plusApi.plus, plusApi.known);

  const apply = useCallback((n: Sync) => {
    setS(n);
    loadTheme().then((th) => updateWidgets(n, th));
  }, []);
  const refresh = useCallback(async () => {
    if (!api.hasAuth()) return;
    try {
      apply(await api.sync());
    } catch (e: any) {
      // ログインが無効になったときは、この端末のログインだけを消す（サーバーのアカウントは消さない）
      if (e?.status === 401) {
        await api.signOutLocal();
        resetPush();
        clearWidgets();
        setAuthed(false);
      }
    }
  }, [apply]);

  // 起動
  useEffect(() => {
    (async () => {
      setTheme(await loadTheme());
      const a = await api.loadAuth();
      if (a) {
        setAuthed(true);
        const c = await api.cachedSync();
        if (c) setS(c);
        setReady(true);
        await refresh();
        registerPush(false);
        registerRefresh();
      } else setReady(true);
    })();
  }, [refresh]);

  // 招待リンク（nowmoji://join/<code>）とウィジェット（nowmoji://g/<id>）
  useEffect(() => {
    const handle = (url: string | null | undefined) => {
      if (!url) return;
      const j = url.match(/join\/([a-z0-9]{4,16})/i);
      if (j) {
        if (api.hasAuth()) setJoinCode(j[1].toLowerCase());
        else pendingCode.current = j[1].toLowerCase();
      }
      const g = url.match(/\/\/g\/([A-Za-z0-9_-]+)/);
      if (g) setFocusGroup(g[1]);
    };
    Linking.getInitialURL().then(handle);
    const sub = Linking.addEventListener('url', (e) => handle(e.url));
    // 通知（気分・リアクション・ひとこと返信）をタップしたら、そのグループを開く
    const open = (r: Notifications.NotificationResponse | null) => {
      const gid = r?.notification.request.content.data?.g;
      if (typeof gid === 'string') setFocusGroup(gid + '#' + Date.now());
    };
    Notifications.getLastNotificationResponseAsync().then(open).catch(() => {});
    const nsub = Notifications.addNotificationResponseReceivedListener(open);
    return () => {
      sub.remove();
      nsub.remove();
    };
  }, []);


  // アプリを開いている間は、変更があれば数秒以内に反映する（Wi-Fi・4G・5G どれでも動く普通の HTTPS）
  useEffect(() => {
    let stop = false;
    let v = -1;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      while (!stop) {
        if (AppState.currentState !== 'active') { await sleep(1500); continue; }
        try {
          const r = await api.waitChange(v);
          if (stop) break;
          if (r.changed && v >= 0) await refresh();
          v = r.v;
        } catch {
          await sleep(4000);
        }
      }
    })();
    return () => { stop = true; };
  }, [refresh]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => st === 'active' && refresh());
    const iv = setInterval(() => AppState.currentState === 'active' && refresh(), 60000); // 予備（ロングポーリングが止まったとき）
    return () => {
      sub.remove();
      clearInterval(iv);
    };
  }, [refresh]);


  if (!ready) return <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={C.accent} /></View>;
  if (!authed || !s)
    return (
      <Welcome
        onDone={(n) => {
          setAuthed(true);
          apply(n);
          if (pendingCode.current) setJoinCode(pendingCode.current);
        }}
      />
    );
  return (
    <Main
      s={s}
      apply={apply}
      refresh={refresh}
      plusApi={plusApi}
      theme={theme}
      setTheme={(v) => {
        setTheme(v);
        saveTheme(v);
        updateWidgets(s, v);
      }}
      joinCode={joinCode}
      clearJoin={() => setJoinCode(null)}
      focusGroup={focusGroup}
      onSignedOut={() => {
        resetPush();
        clearWidgets();
        setAuthed(false);
        setS(null);
      }}
    />
  );
}

/* ---------- はじめに ---------- */
function Welcome({ onDone }: { onDone: (s: Sync) => void }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [xfer, setXfer] = useState<string | null>(null);
  const claim = async () => {
    if (busy || !xfer) return;
    setBusy(true);
    setErr('');
    try {
      onDone(await api.claimTransfer(xfer));
    } catch (e: any) {
      setErr(e?.status === 404 || e?.status === 400 ? t.xferBad : e?.status === 429 ? t.slowDown : t.network);
    }
    setBusy(false);
  };
  const go = async () => {
    const n = name.trim();
    if (!n || busy) return;
    setBusy(true);
    setErr('');
    try {
      onDone(await api.register(n));
    } catch {
      setErr(t.network);
    }
    setBusy(false);
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 28, paddingTop: 50, gap: 18 }} keyboardShouldPersistTaps="handled">
          <Image source={require('./assets/icon.png')} style={{ width: 92, height: 92, borderRadius: 22 }} />
          <Text style={{ fontSize: 34, fontWeight: '900', color: C.ink }}>Moodpeek</Text>
          <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink, lineHeight: 30 }}>{t.tagline}</Text>
          <Text style={{ fontSize: 15, color: C.sub, lineHeight: 23 }}>{t.welcomeBody}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginVertical: 6 }}>
            {(['happy', 'miss', 'sleepy', 'work'] as MoodId[]).map((m, i) => (
              <Sticker key={m} p={{ id: m, g: '', from: '', kind: 'kao', mood: m, kao: KAO[m], word: '', img: null, at: 0 }} color={SERVER_COLORS[[0, 2, 3, 1][i]]} size={72} tilt={[-4, 3, -2, 4][i]} mini />
            ))}
          </View>
          <Text style={st.label}>{t.yourName}</Text>
          <TextInput value={name} onChangeText={setName} placeholder={t.namePh} placeholderTextColor="#B5AEBB" maxLength={12} style={st.input} returnKeyType="done" onSubmitEditing={go} />
          {err ? <Text style={{ color: C.danger }}>{err}</Text> : null}
          <Btn label={t.start} onPress={go} disabled={!name.trim() || busy} busy={busy && xfer === null} />
          {/* 機種変更した人：引き継ぎコードで戻す */}
          {xfer === null ? (
            <Pressable onPress={() => setXfer('')} hitSlop={8}><Text style={[st.link, { textAlign: 'center' }]}>{t.xferHave}</Text></Pressable>
          ) : (
            <View style={{ gap: 10, padding: 14, borderRadius: 18, backgroundColor: C.card }}>
              <Text style={{ color: C.ink, fontWeight: '900' }}>{t.xferHave}</Text>
              <TextInput value={xfer} onChangeText={(v) => setXfer(v.toUpperCase())} placeholder="XXXXX-XXXXX" placeholderTextColor="#6E6878" autoCapitalize="characters" autoCorrect={false} maxLength={11} style={[st.input, { fontSize: 20, letterSpacing: 2, textAlign: 'center', fontWeight: '900' }]} onSubmitEditing={claim} />
              <Btn label={t.xferGo} onPress={claim} disabled={xfer.replace(/[^A-Za-z0-9]/g, '').length !== 10 || busy} busy={busy} />
            </View>
          )}
          <Text style={{ fontSize: 12, color: C.sub, lineHeight: 18 }}>
            {t.agree}{' '}
            <Text style={st.link} onPress={() => Linking.openURL(`${api.SERVER}/terms?lang=${LANG}`)}>{t.terms}</Text>
            {'  '}
            <Text style={st.link} onPress={() => Linking.openURL(`${api.SERVER}/privacy?lang=${LANG}`)}>{t.privacy}</Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ---------- メイン ---------- */
type Sheet = null | { k: 'widget' } | { k: 'react'; u: User; post: Post } | { k: 'group' } | { k: 'new' } | { k: 'cal' } | { k: 'plus'; why?: string } | { k: 'settings' } | { k: 'person'; u: User; post?: Post } | { k: 'join'; code: string } | { k: 'focus' } | { k: 'compose' };

function Main(props: { s: Sync; apply: (s: Sync) => void; refresh: () => Promise<void>; plusApi: PlusApi; theme: string; setTheme: (v: string) => void; joinCode: string | null; clearJoin: () => void; focusGroup: string | null; onSignedOut: () => void }) {
  const { s, apply, plusApi } = props;
  const plus = plusApi.plus;
  const [gid, setGid] = useState<string | null>(s.groups[0]?.id || null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [toast, setToast] = useState('');
  const [fav, setFav] = useState<Post | null>(null);
  const insets = useSafeAreaInsets();
  const g = s.groups.find((x) => x.id === gid) || s.groups[0] || null;

  useEffect(() => {
    if (!g && s.groups[0]) setGid(s.groups[0].id);
  }, [s.groups.length]);
  useEffect(() => {
    const fg = props.focusGroup?.split('#')[0];
    if (fg && s.groups.some((x) => x.id === fg)) setGid(fg);
  }, [props.focusGroup]);
  useEffect(() => {
    if (props.joinCode) {
      setSheet({ k: 'join', code: props.joinCode });
      props.clearJoin();
    }
  }, [props.joinCode]);
  useEffect(() => {
    AsyncStorage.getItem(K_FAV).then((v) => v && setFav(JSON.parse(v))).catch(() => {});
  }, []);
  // 通知がオフだとウィジェットがすぐ更新されないので、オンにする案内を出す
  const [push, setPush] = useState('granted');
  useEffect(() => {
    const check = () => pushStatus().then(setPush);
    check();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && check());
    return () => sub.remove();
  }, []);
  // 通知の一時オフ（1時間・3時間・明日の朝まで）。期限が来たら自動で戻る
  const sRef = useRef(s);
  sRef.current = s;
  const [quiet, setQuietAt] = useState(0);
  useEffect(() => {
    const check = async () => {
      const q = await quietUntil();
      setQuietAt(q);
      // サーバー側の期限がずれていたら（送れなかった等）合わせる
      const sv = sRef.current.me.quietUntil || 0;
      if (Math.abs(q - sv) > 120e3) api.updateMe({ quietMin: q ? Math.ceil((q - Date.now()) / 60e3) : 0 }).then(props.apply).catch(() => {});
    };
    check();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && check());
    const iv = setInterval(() => quietUntil().then(setQuietAt), 30e3);
    return () => (sub.remove(), clearInterval(iv));
  }, []);
  const quietFor = async (min: number) => {
    const until = await setQuiet(min);
    setQuietAt(until);
    say(until ? t.quietUntilT(clock(until)) + '（' + t.quietWidgets + '）' : t.quietResumed);
    try {
      props.apply(await api.updateMe({ quietMin: min }));
    } catch {
      // サーバーに伝わらなくても、この端末の毎時のお知らせは止まっている。次に開いたときにもう一度送る
    }
  };
  const quietMenu = () => {
    const toMorning = () => {
      const d = new Date();
      d.setDate(d.getDate() + (d.getHours() >= 7 ? 1 : 0));
      d.setHours(7, 0, 0, 0);
      return Math.ceil((d.getTime() - Date.now()) / 60e3);
    };
    Alert.alert(t.quietTitle, quiet ? t.quietUntilT(clock(quiet)) : t.quietWidgets, [
      ...(quiet ? [{ text: t.quietResume, onPress: () => quietFor(0) }] : []),
      { text: t.quiet1h, onPress: () => quietFor(60) },
      { text: t.quiet3h, onPress: () => quietFor(180) },
      { text: t.quietMorning, onPress: () => quietFor(toMorning()) },
      { text: t.cancel, style: 'cancel' as const },
    ]);
  };
  // ウィジェットの置き方の案内（「置けた」を押すまで出す）
  const [wgDone, setWgDone] = useState(true);
  useEffect(() => {
    AsyncStorage.getItem(K_WGUIDE).then((v) => setWgDone(v === 'done')).catch(() => {});
  }, []);
  const finishWidgetGuide = () => {
    setWgDone(true);
    AsyncStorage.setItem(K_WGUIDE, 'done').catch(() => {});
  };
  // 落書き・イラストを大きく見る
  const [view, setView] = useState<{ p: Post; who: string } | null>(null);
  const turnOnPush = async () => {
    if (push === 'denied') return Linking.openSettings();
    await registerPush(true);
    setPush(await pushStatus());
  };
  useEffect(() => {
    if (plusApi.error) say(t.buyError);
  }, [plusApi.error]);

  const say = (m: string) => {
    setToast(m);
    setTimeout(() => setToast((x) => (x === m ? '' : x)), 2200);
  };
  // 作業中の残り時間を進めるため、30秒ごとに描き直す
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), 30e3);
    return () => clearInterval(iv);
  }, []);
  const left = (p?: Post | null) => (p?.fu && p.fu > now ? Math.ceil((p.fu - now) / 60e3) : 0);
  const others = g ? g.members.filter((m) => m.id !== s.me.id) : [];
  const blocked = new Set(s.blocked.map((b) => b.id));
  const ordered = g ? [...others].sort((a, b) => (blocked.has(b.id) ? 0 : g.latest[b.id]?.at || 0) - (blocked.has(a.id) ? 0 : g.latest[a.id]?.at || 0)) : [];
  const { width } = useWindowDimensions();
  const myLeft = g ? left(g.latest[s.me.id]) : 0;
  const focusing = g ? others.filter((m) => !blocked.has(m.id) && left(g.latest[m.id]) > 0).length : 0;
  const endFocus = async () => {
    if (!g) return;
    try {
      const n = await api.post(g.id, { kind: 'kao', mood: 'free', kao: KAO.free, word: t.focusDoneWord });
      apply(n);
    } catch {
      say(t.network);
    }
  };

  const bub = Math.floor((width - 16 * 2 - 18) / 2);
  const me = g?.latest[s.me.id];
  return (
    <View style={{ flex: 1, backgroundColor: D.bg }}>
      <StatusBar style="light" />
      <View style={{ flex: 1 }}>
        {/* 上：グループ（文字のタブ）と小さなアイコン */}
        <View style={{ paddingTop: insets.top + 4, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center' }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', gap: 16, paddingHorizontal: 6 }} style={{ flex: 1 }}>
            {s.groups.map((x) => (
              <Pressable key={x.id} onPress={() => (x.id === g?.id ? setSheet({ k: 'group' }) : setGid(x.id))} hitSlop={8}>
                <Text style={{ fontSize: x.id === g?.id ? 24 : 17, fontWeight: '900', color: x.id === g?.id ? D.ink : D.sub, letterSpacing: -0.4 }} numberOfLines={1}>{x.name}</Text>
              </Pressable>
            ))}
            <Pressable onPress={() => setSheet({ k: 'new' })} accessibilityLabel={t.makeGroup} hitSlop={8} style={st.dIcon}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={D.sub} strokeWidth={2.4} strokeLinecap="round"><Path d="M12 5v14M5 12h14" /></Svg>
            </Pressable>
          </ScrollView>
          {g ? (
            <Pressable onPress={() => setSheet({ k: 'cal' })} style={st.dIcon} accessibilityLabel={t.calendar} hitSlop={6}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={D.ink} strokeWidth={2} strokeLinecap="round"><Rect x={3.5} y={5} width={17} height={15.5} rx={4} /><Path d="M3.5 10h17M8 3v4M16 3v4" /></Svg>
            </Pressable>
          ) : null}
          <Pressable onPress={quietMenu} style={[st.dIcon, quiet ? { backgroundColor: D.ink } : null]} accessibilityLabel={quiet ? t.quietUntilT(clock(quiet)) : t.quietTitle} hitSlop={6}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={quiet ? D.bg : D.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15L6 16.5zM10 20.5a2 2 0 0 0 4 0" />
              {quiet ? <Path d="M4 4l16 16" /> : null}
            </Svg>
          </Pressable>
          <Pressable onPress={() => setSheet({ k: 'settings' })} style={st.dIcon} accessibilityLabel={t.settings} hitSlop={6}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={D.ink} strokeWidth={2} strokeLinecap="round"><Circle cx={12} cy={12} r={3} /><Path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" /></Svg>
          </Pressable>
        </View>

        {!g ? (
          <NoGroup onNew={() => setSheet({ k: 'new' })} />
        ) : (
          <>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 140 }}>
              {push !== 'granted' ? (
                <Pressable onPress={turnOnPush} style={st.dNote} accessibilityRole="button">
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: D.ink }}>{t.pushTitle}</Text>
                    <Text style={{ fontSize: 12, color: D.sub, lineHeight: 17, marginTop: 2 }}>{t.pushBody}</Text>
                  </View>
                  <Text style={st.dNoteBtn}>{push === 'denied' ? t.pushOpen : t.pushOn}</Text>
                </Pressable>
              ) : null}
              {push === 'granted' && !wgDone ? (
                <Pressable onPress={() => setSheet({ k: 'widget' })} style={st.dNote} accessibilityRole="button">
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: D.ink }}>{t.wgTitle}</Text>
                    <Text style={{ fontSize: 12, color: D.sub, lineHeight: 17, marginTop: 2 }}>{t.wgBody}</Text>
                  </View>
                  <Text style={st.dNoteBtn}>{t.wgHow}</Text>
                </Pressable>
              ) : null}
              {/* 自分の気分に届いた「ひとこと」：自分にだけ見える。長押しでブロック・報告 */}
              {me?.rp?.length ? (
                <View style={st.replies}>
                  <Text style={{ fontSize: 11.5, color: D.sub, fontWeight: '800', marginBottom: 6 }}>{t.repliesTitle}</Text>
                  {[...me.rp].sort((x, y) => y.at - x.at).slice(0, 3).map((r) => {
                    const who = g?.members.find((m) => m.id === r.u);
                    if (!who || blocked.has(r.u)) return null;
                    return (
                      <Pressable key={r.u} onLongPress={() => setSheet({ k: 'person', u: who })} delayLongPress={350} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 5 }}>
                        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: vivid(who.color) }} />
                        <Text style={{ color: D.ink, fontWeight: '900', fontSize: 13.5 }}>{who.name}</Text>
                        <Text style={{ flex: 1, color: D.ink, fontSize: 13.5 }} numberOfLines={1}>{r.t}</Text>
                        <Text style={{ color: D.sub, fontSize: 11 }}>{ago(r.at)}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
              {/* 友だちが2人以上作業中なら、さそう */}
              {focusing >= 2 && !myLeft ? (
                <Pressable onPress={() => setSheet({ k: 'focus' })} style={({ pressed }) => [st.together, pressed && { opacity: 0.6 }]} accessibilityRole="button">
                  <View style={{ flexDirection: 'row' }}>
                    {others.filter((m) => !blocked.has(m.id) && left(g.latest[m.id]) > 0).slice(0, 4).map((m, i) => (
                      <View key={m.id} style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: vivid(m.color), marginLeft: i ? -4 : 0, borderWidth: 2, borderColor: D.bg }} />
                    ))}
                  </View>
                  <Text style={{ flex: 1, fontSize: 13, color: D.sub, fontWeight: '700' }}>{t.focusTogether(focusing)}</Text>
                  <Text style={{ fontSize: 13, fontWeight: '900', color: D.ink }}>{t.focusJoin} ›</Text>
                </Pressable>
              ) : null}
              {others.length === 0 ? (
                <Pressable onPress={() => setSheet({ k: 'group' })} style={{ alignItems: 'center', paddingVertical: 50, gap: 10 }}>
                  <Text style={{ fontSize: 40, color: D.ink, fontWeight: '800' }}>{ltr('(´ω`)')}</Text>
                  <Text style={{ color: D.ink, fontWeight: '900', fontSize: 16 }}>{t.invite}</Text>
                </Pressable>
              ) : null}
              {/* 友だち：大きな丸。最近送った順 */}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 26, paddingTop: 6 }}>
                {ordered.map((m, i) => {
                  const p = blocked.has(m.id) ? undefined : g.latest[m.id];
                  const size = i < 4 ? bub : Math.floor((width - 32 - 36) / 3);
                  const fl = left(p);
                  const mine = p?.re?.find((x) => x.u === s.me.id);
                  return (
                    <Pressable key={m.id} style={({ pressed }) => [{ width: size }, pressed && { transform: [{ scale: 0.96 }] }]} onPress={() => (p?.img ? setView({ p, who: m.name }) : p ? setSheet({ k: 'react', u: m, post: p }) : undefined)} onLongPress={() => setSheet({ k: 'person', u: m, post: p })} delayLongPress={350}>
                      <Sticker p={p} color={m.color} size={size} tilt={TILTS[i % TILTS.length]} name={m.name} small={i >= 4} top={p ? (fl ? null : ago(p.at)) : null} focus={fl ? t.focusRemain(fl) : null} react={mine ? api.REACTS[mine.r] : null} />
                      {p && !fl && label(p) ? <Text style={{ fontSize: i < 4 ? 12.5 : 11, color: D.sub, fontWeight: '700', marginTop: 12, textAlign: 'center' }} numberOfLines={1}>{label(p)}</Text> : null}
                      {!p ? <Text style={{ fontSize: 12, color: D.sub, fontWeight: '700', marginTop: 12, textAlign: 'center' }}>{t.nothingYet}</Text> : null}
                    </Pressable>
                  );
                })}
              </View>
              <AdBanner hide={!props.plusApi.known || props.plusApi.plus} style={{ marginTop: 26 }} />
            </ScrollView>

            {/* 下：自分の気分・送る・作業 */}
            <View style={[st.dock, { paddingBottom: insets.bottom + 10 }]}>
              <Pressable onPress={() => (me?.img ? setView({ p: me, who: t.you }) : setSheet({ k: 'compose' }))} style={{ alignItems: 'center', width: 64 }} accessibilityLabel={t.you}>
                <Sticker p={me} color={s.me.color} size={52} tilt={-4} mini />
                <Text style={{ fontSize: 10.5, color: D.sub, fontWeight: '800', marginTop: 6 }} numberOfLines={1}>{myLeft ? t.focusRemain(myLeft) : t.you}</Text>
              </Pressable>
              <Pressable onPress={() => setSheet({ k: 'compose' })} style={({ pressed }) => [st.shutter, pressed && { transform: [{ scale: 0.94 }] }]} accessibilityRole="button" accessibilityLabel={t.send}>
                <View style={st.shutterIn}>
                  <Text style={{ fontSize: 24, fontWeight: '900', color: '#111' }}>{ltr('ω')}</Text>
                </View>
              </Pressable>
              <Pressable onPress={() => (myLeft ? endFocus() : setSheet({ k: 'focus' }))} style={{ alignItems: 'center', width: 64 }} accessibilityRole="button" accessibilityLabel={myLeft ? t.focusEnd : t.focusStart}>
                <View style={[st.dRound, myLeft ? { backgroundColor: D.ink } : null]}>
                  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={myLeft ? D.bg : D.ink} strokeWidth={2.2} strokeLinecap="round">
                    {myLeft ? <Rect x={7} y={7} width={10} height={10} rx={2.5} fill={D.bg} /> : <><Circle cx={12} cy={13} r={8} /><Path d="M12 9v4l2.5 2M9.5 2.8h5" /></>}
                  </Svg>
                </View>
                <Text style={{ fontSize: 10.5, color: D.sub, fontWeight: '800', marginTop: 6 }}>{myLeft ? t.focusEnd : t.focusStart}</Text>
              </Pressable>
            </View>
          </>
        )}
      </View>

      {toast && !sheet && !view ? <Toast m={toast} bottom={insets.bottom + 120} /> : null}

      <Modal visible={!!view} transparent animationType="fade" onRequestClose={() => setView(null)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(20,16,24,.92)', alignItems: 'center', justifyContent: 'center', padding: 18 }} onPress={() => setView(null)}>
          {view?.p.img ? (
            <View style={{ width: '100%', aspectRatio: view.p.kind === 'doodle' ? 1.15 : 1, borderRadius: 22, overflow: 'hidden', backgroundColor: '#FFFFFF' }}>
              <Image source={{ uri: api.imgUrl(view.p.img) }} resizeMode="contain" style={{ width: '100%', height: '100%' }} />
            </View>
          ) : null}
          {view ? (
            <View style={{ alignItems: 'center', marginTop: 14, gap: 4 }}>
              <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '900' }}>{view.who}</Text>
              {view.p.from !== s.me.id && g?.members.some((m) => m.id === view.p.from) ? (
                <Pressable
                  onPress={() => {
                    const u = g!.members.find((m) => m.id === view.p.from)!;
                    const post = view.p;
                    setView(null);
                    setTimeout(() => setSheet({ k: 'react', u, post }), 250);
                  }}
                  style={{ marginTop: 6, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.16)' }}
                  accessibilityRole="button"
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '900' }}>{(() => { const mine = view.p.re?.find((x) => x.u === s.me.id); return mine ? t.reactMine(api.REACTS[mine.r] || '') : t.react; })()}</Text>
                </Pressable>
              ) : null}
              {view.p.word ? <Text style={{ color: '#FFFFFF', fontSize: 15 }}>{view.p.word}</Text> : null}
              <Text style={{ color: '#C9C2D2', fontSize: 12 }}>{ago(view.p.at)}</Text>
            </View>
          ) : null}
          <Text style={{ color: '#C9C2D2', fontSize: 12, marginTop: 18 }}>{t.tapToClose}</Text>
        </Pressable>
        {toast ? <Toast m={toast} top={insets.top + 54} /> : null}
      </Modal>
      <Modal visible={!!sheet} transparent animationType="slide" onRequestClose={() => setSheet(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable style={st.dim} onPress={() => setSheet(null)} />
        <View style={[st.sheet, { paddingBottom: insets.bottom + 18 }, sheet?.k === 'compose' && { backgroundColor: D.card, paddingHorizontal: 6 }]}>
          {sheet?.k === 'group' && g ? <GroupSheet g={g} me={s.me} apply={apply} close={() => setSheet(null)} say={say} onPerson={(u) => setSheet({ k: 'person', u, post: g.latest[u.id] })} /> : null}
          {sheet?.k === 'new' ? <NewGroupSheet s={s} plus={plus} apply={apply} close={() => setSheet(null)} say={say} onMade={(id) => setGid(id)} needPlus={() => say(t.groupsPlus)} /> : null}
          {sheet?.k === 'join' ? <JoinSheet code={sheet.code} plus={plus} s={s} apply={apply} close={() => setSheet(null)} say={say} onJoined={(id) => setGid(id)} needPlus={() => say(t.groupsPlus)} /> : null}
          {sheet?.k === 'cal' && g ? <CalendarSheet g={g} me={s.me} plus={plus} fav={fav} needPlus={() => say(t.olderPlus)} close={() => setSheet(null)} /> : null}
          {sheet?.k === 'plus' ? <PlusSheet api={plusApi} why={sheet.why} close={() => setSheet(null)} say={say} /> : null}
          {sheet?.k === 'settings' ? <SettingsSheet s={s} apply={apply} plusApi={plusApi} theme={props.theme} setTheme={props.setTheme} close={() => setSheet(null)} say={say} needPlus={(why) => why && say(why)} openPlus={() => setSheet({ k: 'plus' })} onSignedOut={props.onSignedOut} onWidgetGuide={() => setSheet({ k: 'widget' })} /> : null}
          {sheet?.k === 'react' && g ? <ReactSheet g={g} u={sheet.u} post={g.latest[sheet.u.id]?.id === sheet.post.id ? g.latest[sheet.u.id] : sheet.post} me={s.me.id} apply={apply} close={() => setSheet(null)} say={say} /> : null}
          {sheet?.k === 'compose' && g ? (
            <Composer
              g={g}
              groups={s.groups}
              plus={plus}
              say={say}
              onSent={(n) => {
                apply(n);
                registerPush(true);
                registerRefresh();
                setSheet(null);
              }}
              needPlus={(why) => why && say(why)}
              bottom={0}
            />
          ) : null}
          {sheet?.k === 'focus' && g ? <FocusSheet g={g} groups={s.groups} apply={apply} close={() => setSheet(null)} say={say} /> : null}
          {sheet?.k === 'widget' ? <WidgetGuide close={() => setSheet(null)} done={() => (finishWidgetGuide(), setSheet(null))} /> : null}
          {sheet?.k === 'person' ? (
            <PersonSheet
              u={sheet.u}
              post={sheet.post}
              plus={plus}
              isBlocked={blocked.has(sheet.u.id)}
              apply={apply}
              close={() => setSheet(null)}
              say={say}
              onFav={(p) => {
                setFav(p);
                AsyncStorage.setItem(K_FAV, JSON.stringify(p)).catch(() => {});
                say(t.favorited);
                setSheet(null);
              }}
              needPlus={() => {}}
            />
          ) : null}
        </View>
        </KeyboardAvoidingView>
        {/* シートを開いている間の案内（シートの下に隠れて見えなかった） */}
        {toast ? <Toast m={toast} top={insets.top + 54} /> : null}
      </Modal>
    </View>
  );
}

/* ---------- ステッカー ---------- */
// 友だちの気分は、平らな強い色の「切り抜きステッカー」。少し傾けて貼ったように並べる
// サーバーが決める10色（落ち着いた色）を、同じ順番で鮮やかな10色に置き換える。同じ人はどの画面でも同じ色
const SERVER_COLORS = ['#E58B6B', '#5AA39B', '#C98BB5', '#6C9BD2', '#D9A441', '#8C9A5B', '#7C6BC4', '#D9727F', '#4FA0B8', '#B08455'];
const VIVID = ['#FF6B4A', '#2FD39A', '#FF7AC8', '#4DA8FF', '#FFC83D', '#A8E04B', '#8B6CFF', '#FF4F7B', '#38D6E0', '#FF9F2E'];
const TILTS = [-3, 2.5, 2, -2.5, 3, -2];
function vivid(color: string) {
  const i = SERVER_COLORS.indexOf((color || '').toUpperCase());
  if (i >= 0) return VIVID[i];
  let h = 0;
  for (const ch of color || '') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return VIVID[h % VIVID.length];
}
function Sticker({ p, color, size, tilt, name, small, mini, top, focus, react }: { p?: Post | null; color: string | number; size: number; tilt: number; name?: string; small?: boolean; mini?: boolean; top?: string | null; focus?: string | null; react?: string | null }) {
  const bg = typeof color === 'number' ? VIVID[color % VIVID.length] : vivid(color);
  const edge = mini ? 3 : small ? 4 : 6;
  const r = size * 0.3;
  const k = p ? p.kao || (p.mood ? KAO[p.mood as MoodId] : '') : '';
  return (
    <View style={{ width: size, height: size, transform: [{ rotate: `${tilt}deg` }] }}>
      <View style={{ width: size, height: size, borderRadius: r, backgroundColor: p ? '#fff' : 'transparent', padding: p ? edge : 0, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 6 } }}>
        {!p ? (
          <View style={{ flex: 1, borderRadius: r, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: size * 0.16, color: 'rgba(255,255,255,0.3)', fontWeight: '900' }}>{ltr('( ˘ω˘ )')}</Text>
          </View>
        ) : (
          <View style={{ flex: 1, borderRadius: r - edge, backgroundColor: bg, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
            {p.img ? (
              <Image source={{ uri: api.imgUrl(p.img) }} resizeMode="cover" style={{ width: '100%', height: '100%', backgroundColor: '#fff' }} />
            ) : p.kind === 'art' && p.mood && ART[p.mood as MoodId] ? (
              <Image source={ART[p.mood as MoodId]} style={{ width: '82%', height: '82%' }} />
            ) : (
              <Text style={{ fontSize: fitFont(k, size * 0.8, size * (mini ? 0.17 : 0.19)), fontWeight: '900', color: '#141217' }} numberOfLines={1}>{ltr(k)}</Text>
            )}
          </View>
        )}
      </View>
      {/* 作業中：黄色いラベル。いつもは右上に経過時間 */}
      {focus ? (
        <View style={[st.tag, { backgroundColor: '#FFE14D', left: -6, top: -8 }]}>
          <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth={3} strokeLinecap="round"><Circle cx={12} cy={13} r={8} /><Path d="M12 9v4l2.5 2M9.5 2.8h5" /></Svg>
          <Text style={[st.tagT, { color: '#111' }]}>{focus}</Text>
        </View>
      ) : top && !mini ? (
        <View style={[st.tag, { right: -4, top: -8 }]}><Text style={st.tagT}>{top}</Text></View>
      ) : null}
      {react ? <View style={[st.tag, { right: -6, bottom: small ? -6 : 22, backgroundColor: '#fff' }]}><Text style={[st.tagT, { color: '#111' }]}>{react}</Text></View> : null}
      {name && !mini ? (
        <View style={[st.nameTag, { bottom: -12 }]}><Text style={{ color: '#fff', fontWeight: '900', fontSize: small ? 11 : 14 }} numberOfLines={1}>{name}</Text></View>
      ) : null}
    </View>
  );
}

/* ---------- 丸い気分 ---------- */
// その人の色の丸に、白い顔文字（画像・イラストなら丸く切り抜き）
function Bubble({ p, color, size }: { p?: Post | null; color: string; size: number }) {
  const box = { width: size, height: size, borderRadius: size / 2, overflow: 'hidden' as const, alignItems: 'center' as const, justifyContent: 'center' as const };
  if (!p) return <View style={[box, { borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.18)' }]} />;
  if (p.img) return <View style={[box, { backgroundColor: '#fff' }]}><Image source={{ uri: api.imgUrl(p.img) }} resizeMode="cover" style={{ width: size, height: size }} /></View>;
  if (p.kind === 'art' && p.mood && ART[p.mood as MoodId]) return <View style={[box, { backgroundColor: color }]}><Image source={ART[p.mood as MoodId]} style={{ width: size * 0.8, height: size * 0.8 }} /></View>;
  const k = p.kao || (p.mood ? KAO[p.mood as MoodId] : '');
  const gid = 'g' + color.replace('#', '');
  return (
    <View style={box}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Defs>
          <RadialGradient id={gid} cx="35%" cy="30%" r="80%">
            <Stop offset="0" stopColor={tint(color, 0.55)} />
            <Stop offset="0.55" stopColor={color} />
            <Stop offset="1" stopColor={shade(color, 0.72)} />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${gid})`} />
      </Svg>
      <Text style={{ fontSize: fitFont(k, size * 0.82, size * 0.2), fontWeight: '900', color: '#fff', textShadowColor: 'rgba(0,0,0,0.18)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }} numberOfLines={1}>{ltr(k)}</Text>
    </View>
  );
}
// 色を暗くする
function shade(hex: string, f: number) {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
  if (!isFinite(n)) return hex;
  const c = (v: number) => Math.round(v * f).toString(16).padStart(2, '0');
  return '#' + c(n >> 16) + c((n >> 8) & 255) + c(n & 255);
}

/* ---------- Face ID でロック ---------- */
// 設定でオンにすると、アプリを開くたび（裏から戻ったときも）Face ID／パスコードを求める
const K_LOCK = 'nm.lock.v1';
let lockListeners: ((on: boolean) => void)[] = [];
export function AppLock() {
  const [on, setOn] = useState(false);
  const [locked, setLocked] = useState(false);
  const busy = useRef(false);
  const ask = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const r = await LocalAuth.authenticateAsync({ promptMessage: t.lockPrompt, fallbackLabel: t.lockPasscode });
      if (r.success) setLocked(false);
    } catch {}
    busy.current = false;
  }, []);
  useEffect(() => {
    AsyncStorage.getItem(K_LOCK).then((v) => { if (v === '1') { setOn(true); setLocked(true); } }).catch(() => {});
    const l = (v: boolean) => setOn(v);
    lockListeners.push(l);
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'background') setLocked((x) => x || onRef.current);
    });
    return () => { lockListeners = lockListeners.filter((x) => x !== l); sub.remove(); };
  }, []);
  const onRef = useRef(on);
  onRef.current = on;
  useEffect(() => {
    if (locked) ask();
  }, [locked, ask]);
  if (!on || !locked) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: D.bg, alignItems: 'center', justifyContent: 'center', gap: 18 }]}>
      <Image source={require('./assets/icon.png')} style={{ width: 92, height: 92, borderRadius: 22 }} />
      <Pressable onPress={ask} style={{ backgroundColor: '#FFE14D', borderRadius: 999, paddingHorizontal: 26, paddingVertical: 14 }} accessibilityRole="button">
        <Text style={{ fontSize: 16, fontWeight: '900', color: '#111' }}>{t.lockOpen}</Text>
      </Pressable>
    </View>
  );
}
function LockRow({ say }: { say: (m: string) => void }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(K_LOCK).then((v) => setOn(v === '1')).catch(() => {});
  }, []);
  const toggle = async () => {
    const v = !on;
    if (v) {
      const has = await LocalAuth.hasHardwareAsync().catch(() => false);
      const enrolled = await LocalAuth.isEnrolledAsync().catch(() => false);
      if (!has || !enrolled) return say(t.lockUnavailable);
      const r = await LocalAuth.authenticateAsync({ promptMessage: t.lockPrompt }).catch(() => ({ success: false }));
      if (!r.success) return;
    }
    setOn(v);
    AsyncStorage.setItem(K_LOCK, v ? '1' : '0').catch(() => {});
    lockListeners.forEach((l) => l(v));
  };
  return (
    <Pressable onPress={toggle} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderRadius: 14, padding: 12 }} accessibilityRole="switch" accessibilityState={{ checked: on }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14, fontWeight: '900', color: C.ink }}>{t.lockTitle}</Text>
        <Text style={{ fontSize: 12, color: C.sub, marginTop: 2 }}>{t.lockNote}</Text>
      </View>
      <View style={{ width: 46, height: 28, borderRadius: 14, backgroundColor: on ? '#3BB273' : 'rgba(255,255,255,0.15)', padding: 3, alignItems: on ? 'flex-end' : 'flex-start' }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff' }} />
      </View>
    </Pressable>
  );
}

/* ---------- 機種変更の引き継ぎ ---------- */
function XferBox({ say }: { say: (m: string) => void }) {
  const [x, setX] = useState<{ code: string; exp: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const make = async () => {
    setBusy(true);
    try {
      setX(await api.makeTransfer());
    } catch {
      say(t.network);
    }
    setBusy(false);
  };
  const shown = x ? `${x.code.slice(0, 5)}-${x.code.slice(5)}` : '';
  const until = x ? new Date(x.exp) : null;
  return (
    <View style={{ gap: 10, padding: 14, borderRadius: 18, backgroundColor: C.card }}>
      <Text style={{ color: C.ink, fontWeight: '900', fontSize: 15 }}>{t.xferTitle}</Text>
      <Text style={{ color: C.sub, fontSize: 12.5, lineHeight: 18 }}>{t.xferBody}</Text>
      {x ? (
        <>
          <Pressable onPress={() => { Clipboard.setStringAsync(shown).catch(() => {}); say(t.copied); }} style={{ alignItems: 'center', paddingVertical: 12, borderRadius: 14, backgroundColor: C.soft }}>
            <Text style={{ color: C.ink, fontSize: 26, fontWeight: '900', letterSpacing: 3, fontVariant: ['tabular-nums'] }} selectable>{shown}</Text>
            <Text style={{ color: C.sub, fontSize: 12, marginTop: 4 }}>{t.xferExp(`${until!.getMonth() + 1}/${until!.getDate()} ${until!.getHours()}:${String(until!.getMinutes()).padStart(2, '0')}`)}</Text>
          </Pressable>
        </>
      ) : (
        <Btn light label={t.xferMake} onPress={make} busy={busy} disabled={busy} />
      )}
    </View>
  );
}

/* ---------- 送り先のグループ（複数選べる） ---------- */
function Targets({ groups, to, setTo }: { groups: Group[]; to: string[]; setTo: (v: string[]) => void }) {
  if (groups.length < 2) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 2, alignItems: 'center' }}>
      <Text style={{ color: D.sub, fontSize: 12, fontWeight: '800' }}>{t.sendTo}</Text>
      {groups.map((x) => {
        const on = to.includes(x.id);
        return (
          <Pressable key={x.id} onPress={() => setTo(on ? (to.length > 1 ? to.filter((i) => i !== x.id) : to) : [...to, x.id])} style={{ borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: on ? D.ink : 'rgba(255,255,255,0.07)', flexShrink: 0 }} accessibilityRole="button" accessibilityState={{ selected: on }}>
            <Text style={{ fontWeight: '900', fontSize: 13, color: on ? D.bg : D.sub }}>{on ? '✓ ' : ''}{x.name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
// 選んだグループに順に送る。最後の結果を画面に反映し、届いた数を返す
async function postMany(ids: string[], body: Parameters<typeof api.post>[1]) {
  let last: Sync | null = null;
  let ok = 0;
  let err: any = null;
  for (const id of ids) {
    try {
      last = await api.post(id, body);
      ok++;
    } catch (e) {
      err = e;
    }
  }
  if (!last) throw err;
  return { last, ok };
}

/* ---------- 作業中の輪 ---------- */
// 気分の四角のまわりに、残り時間ぶんの細い線を引く（時計回りに減っていく）
function FocusRing({ p, now, color, size, children, round }: { p?: Post | null; now: number; color: string; size: number; children: React.ReactNode; round?: boolean }) {
  const on = !!p?.fu && p.fu > now;
  if (!on) return <>{children}</>;
  const pad = round ? 6 : 5;
  const w = size + pad * 2;
  const sw = round ? 3 : 2.5;
  const r = round ? (w - sw) / 2 : size * 0.24 + pad;
  const total = Math.max(1, p!.fu! - p!.at);
  const frac = Math.max(0, Math.min(1, (p!.fu! - now) / total));
  const iw = w - sw;
  const per = 2 * (iw - 2 * r) + 2 * (iw - 2 * r) + 2 * Math.PI * r;
  return (
    <View style={{ width: w, height: w, alignItems: 'center', justifyContent: 'center', margin: -pad }}>
      <Svg width={w} height={w} style={{ position: 'absolute' }}>
        <Rect x={sw / 2} y={sw / 2} width={iw} height={iw} rx={r} fill="none" stroke={round ? 'rgba(255,255,255,0.12)' : tint(color, 0.28)} strokeWidth={sw} />
        <Rect x={sw / 2} y={sw / 2} width={iw} height={iw} rx={r} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={`${per * frac} ${per}`} />
      </Svg>
      {children}
    </View>
  );
}

/* ---------- 作業する ---------- */
// 何分作業するかを選ぶと「(ง`ω´)ง 作業中 〜15:30」を送る。友だちの画面とウィジェットに残り時間が出る
function FocusSheet({ g, groups, apply, close, say }: { g: Group; groups: Group[]; apply: (s: Sync) => void; close: () => void; say: (m: string) => void }) {
  // 5〜240分。60分までは5分刻み、それより上は10分刻み。前回の長さを覚えておく
  const [min, setMin] = useState(50);
  const [to, setTo] = useState<string[]>([g.id]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(K_FOCUS).then((v) => { const n = Number(v); if (n >= 5 && n <= 240) setMin(n); }).catch(() => {});
  }, []);
  const step = (dir: 1 | -1) => {
    Haptics.selectionAsync().catch(() => {});
    setMin((m) => {
      const d = dir > 0 ? (m >= 60 ? 10 : 5) : m > 60 ? 10 : 5;
      return Math.max(5, Math.min(240, m + dir * d));
    });
  };
  const end = new Date(Date.now() + min * 60e3);
  const hm = `${end.getHours()}:${String(end.getMinutes()).padStart(2, '0')}`;
  const go = async () => {
    setBusy(true);
    AsyncStorage.setItem(K_FOCUS, String(min)).catch(() => {});
    try {
      const { last: n } = await postMany(to, { kind: 'kao', mood: 'work', kao: KAO.work, word: t.focusWord(hm), focus: min });
      apply(n);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      close();
    } catch {
      say(t.network);
    }
    setBusy(false);
  };
  const Round = ({ dir }: { dir: 1 | -1 }) => (
    <Pressable onPress={() => step(dir)} onLongPress={() => { for (let i = 0; i < 3; i++) step(dir); }} disabled={dir < 0 ? min <= 5 : min >= 240} style={({ pressed }) => [st.focusRound, (pressed || (dir < 0 ? min <= 5 : min >= 240)) && { opacity: 0.4 }]} accessibilityRole="button" hitSlop={8}>
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={2.6} strokeLinecap="round">{dir > 0 ? <Path d="M12 5v14M5 12h14" /> : <Path d="M5 12h14" />}</Svg>
    </Pressable>
  );
  return (
    <View style={{ gap: 14 }}>
      <Text style={{ fontSize: 20, fontWeight: '900', color: C.ink, textAlign: 'center' }}>{t.focusTitle}</Text>
      <Targets groups={groups} to={to} setTo={setTo} />
      {/* 大きな時間と、−／＋ */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6 }}>
        <Round dir={-1} />
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 56, fontWeight: '900', color: C.ink, fontVariant: ['tabular-nums'], letterSpacing: -1.5 }}>{t.focusMin(min)}</Text>
          <Text style={{ fontSize: 14, fontWeight: '800', color: C.sub, fontVariant: ['tabular-nums'] }}>{t.focusEndsAt(hm)}</Text>
        </View>
        <Round dir={1} />
      </View>
      {/* よく使う長さ */}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[15, 25, 50, 90, 120].map((m) => (
          <Pressable key={m} onPress={() => { Haptics.selectionAsync().catch(() => {}); setMin(m); }} style={[st.focusChip, min === m && { backgroundColor: C.ink }]} accessibilityRole="button" accessibilityState={{ selected: min === m }}>
            <Text style={{ fontSize: 14, fontWeight: '900', color: min === m ? C.onInk : C.ink }}>{m}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={{ fontSize: 12.5, color: C.sub, textAlign: 'center', lineHeight: 18 }}>{t.focusBody}</Text>
      <Pressable onPress={() => !busy && go()} style={({ pressed }) => [st.focusGo, pressed && { opacity: 0.8 }]} accessibilityRole="button">
        {busy ? <ActivityIndicator color="#111" /> : <Text style={{ fontSize: 17, fontWeight: '900', color: '#111' }}>{ltr(KAO.work)}  {t.focusGo}</Text>}
      </Pressable>
    </View>
  );
}

// 画面上の見出し・バナーと重ならないように、ホームでは下（送るボタンの上）に出す
function Toast({ m, top, bottom }: { m: string; top?: number; bottom?: number }) {
  return (
    <View pointerEvents="none" style={[st.toast, bottom != null ? { bottom } : { top }]}>
      <Text style={{ color: C.onInk, fontWeight: '800' }}>{m}</Text>
    </View>
  );
}

const label = (p?: Post | null, mine = false) => {
  if (!p) return '';
  if (p.word) return p.word;
  if (p.kind === 'doodle') return mine ? t.doodleSent : t.doodleGot;
  if (p.kind === 'stamp') return mine ? t.stampSent : t.stampGot;
  return (p.mood && t.moods[p.mood]) || '';
};

function MoodTile({ p, color, size, bare }: { p?: Post | null; color: string; size: number; bare?: boolean }) {
  const box = { width: size, height: size, borderRadius: size * 0.24, backgroundColor: bare ? 'transparent' : vivid(color), alignItems: 'center' as const, justifyContent: 'center' as const, overflow: 'hidden' as const };
  if (!p)
    return (
      <View style={box}>
        <View style={{ width: size * 0.56, height: size * 0.56, borderRadius: size, borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(0,0,0,0.25)' }} />
      </View>
    );
  if (p.kind === 'art' && p.mood && ART[p.mood as MoodId]) return <View style={box}><Image source={ART[p.mood as MoodId]} style={{ width: size * 0.9, height: size * 0.9 }} /></View>;
  if (p.img) return <View style={box}><Image source={{ uri: api.imgUrl(p.img) }} resizeMode="contain" style={{ width: size * (p.kind === 'stamp' ? 0.84 : 0.92), height: size * (p.kind === 'stamp' ? 0.84 : 0.92), borderRadius: p.kind === 'stamp' ? size * 0.1 : 0 }} /></View>;
  const k = p.kao || (p.mood ? KAO[p.mood as MoodId] : '');
  return (
    <View style={box}>
      <Text style={{ fontSize: fitFont(k, size - 8, size * 0.26), fontWeight: '900', color: '#141217' }} numberOfLines={1}>{ltr(k)}</Text>
    </View>
  );
}

function NoGroup({ onNew }: { onNew: () => void }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 24, alignItems: 'center', gap: 14 }}>
      <Text style={{ fontSize: 44, fontWeight: '800', color: C.ink, marginVertical: 20 }}>{ltr('(*´▽`*)')}</Text>
      <Text style={{ fontSize: 20, fontWeight: '900', color: C.ink, textAlign: 'center' }}>{t.noGroupTitle}</Text>
      <Text style={{ fontSize: 14, color: C.sub, lineHeight: 21, textAlign: 'center' }}>{t.noGroupBody}</Text>
      <Btn label={t.makeGroup} onPress={onNew} />
      <Btn label={t.joinByCode} onPress={onNew} light />
    </ScrollView>
  );
}

/* ---------- 送る ---------- */
function Composer({ g, groups, plus, say, onSent, needPlus, bottom }: { g: Group; groups: Group[]; plus: boolean; say: (m: string) => void; onSent: (s: Sync) => void; needPlus: (why: string) => void; bottom: number }) {
  const [to, setTo] = useState<string[]>([g.id]);
  const [tab, setTab] = useState<'mood' | 'doodle' | 'pic'>('mood');
  const sty = 'kao' as 'kao' | 'art';
  const [mood, setMood] = useState<MoodId>('happy');
  const [own, setOwn] = useState('');
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const [stamp, setStamp] = useState<{ uri: string; b64: string } | null>(null);
  const pad = useRef<DoodleHandle>(null);
  const n = charCount(word);
  const cellW = (useWindowDimensions().width - 28) / 4;
  useEffect(() => {
    AsyncStorage.getItem(K_MYKAO).then((v) => v && setMine(JSON.parse(v))).catch(() => {});
  }, []);
  // 自分の顔文字の登録（無料は3つ、Plusは20こ）
  const [mine, setMine] = useState<string[]>([]);
  const saveMine = (l: string[]) => {
    setMine(l);
    AsyncStorage.setItem(K_MYKAO, JSON.stringify(l)).catch(() => {});
  };
  const [showMine, setShowMine] = useState(false);
  const register = (raw: string) => {
    const k = graphemes(raw.trim()).slice(0, 14).join('');
    if (!k) return;
    if (!mine.includes(k)) {
      if (mine.length >= (plus ? MYKAO_PLUS : MYKAO_FREE)) return say(t.kaoFull(plus ? MYKAO_PLUS : MYKAO_FREE));
      saveMine([k, ...mine]);
      say(t.kaoSaved);
    }
    setOwn(k);
    setShowMine(true);
    Haptics.selectionAsync().catch(() => {});
  };
  const addNew = () => {
    if (!mine.length || mine.length < (plus ? MYKAO_PLUS : MYKAO_FREE)) {
      if (Platform.OS === 'ios') return Alert.prompt(t.kaoNew, t.kaoNewHint, [{ text: t.cancel, style: 'cancel' }, { text: t.kaoSave, onPress: (v?: string) => register(v || '') }], 'plain-text');
      const v = typeof window !== 'undefined' ? window.prompt(t.kaoNew) : null;
      if (v) register(v);
    } else if (plus) say(t.kaoFull(MYKAO_PLUS));
    else say(t.kaoFull(MYKAO_FREE));
  };
  const forget = (k: string) =>
    Alert.alert(ltr(k), t.kaoDelQ, [
      { text: t.cancel, style: 'cancel' },
      { text: t.del, style: 'destructive', onPress: () => saveMine(mine.filter((x) => x !== k)) },
    ]);

  // 連打で2回送られないように：送っている間と、送り終えてすぐ（0.8秒）の押し直しは無視する
  const sending = useRef(false);
  const doneAt = useRef(0);
  const send = async () => {
    if (busy || sending.current || Date.now() - doneAt.current < 800) return;
    sending.current = true;
    try {
      await sendNow();
    } finally {
      sending.current = false;
      doneAt.current = Date.now();
    }
  };
  const sendNow = async () => {
    if (n > 20) return say(t.over20(n));
    let body: Parameters<typeof api.post>[1];
    if (tab === 'mood') {
      const o = own.trim();
      body = sty === 'kao' ? (o ? { kind: 'kao', kao: o } : { kind: 'kao', mood }) : { kind: 'art', mood };
    } else if (tab === 'doodle') {
      if (!pad.current?.dirty()) return say(t.drawFirst);
      const b64 = await pad.current.capture();
      if (!b64) return;
      body = { kind: 'doodle', image: b64 };
    } else {
      if (!stamp) return say(t.chooseFirst);
      body = { kind: 'stamp', image: stamp.b64 };
    }
    if (word.trim()) body.word = word.trim();
    setBusy(true);
    try {
      const { last: r, ok } = await postMany(to, body);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      noteGood();
      setWord('');
      setOwn('');
      if (tab === 'doodle') pad.current?.clear();
      if (tab === 'pic') setStamp(null);
      onSent(r);
      say(ok > 1 ? t.sentToN(ok) : t.sentTo(groups.find((x) => x.id === to[0])?.name || g.name));
    } catch (e: any) {
      say(e?.status === 413 ? t.tooBig : e?.status === 429 ? t.slowDown : t.network);
    }
    setBusy(false);
  };
  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, allowsEditing: true, aspect: [1, 1] });
    if (r.canceled || !r.assets?.[0]) return;
    const a = r.assets[0];
    const side = Math.min(a.width, a.height);
    const ctx = ImageManipulator.manipulate(a.uri);
    if (a.width !== a.height) ctx.crop({ originX: (a.width - side) / 2, originY: (a.height - side) / 2, width: side, height: side });
    ctx.resize({ width: 512, height: 512 });
    const img = await ctx.renderAsync();
    const out = await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
    if (out.base64) setStamp({ uri: out.uri, b64: out.base64 });
  };

  return (
    <View style={[st.dComp, { paddingBottom: Math.max(bottom, 10) }]}>
      <Targets groups={groups} to={to} setTo={setTo} />
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {(['mood', 'doodle', 'pic'] as const).map((k) => (
          <Pressable key={k} onPress={() => setTab(k)} style={[st.dTab, tab === k && st.dTabOn]}>
            <Text style={[st.dTabT, tab === k && { color: D.bg }]}>{k === 'mood' ? t.mood : k === 'doodle' ? t.doodle : t.picture}</Text>
          </Pressable>
        ))}
      </View>
      {tab === 'mood' ? (
        <>
          {/* キャラの絵はやめて顔文字だけに（前に届いたキャラの絵は、そのまま表示する） */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {MOOD_IDS.map((m) => {
              const on = mood === m && !(sty === 'kao' && own.trim());
              return (
                <Pressable
                  key={m}
                  onPress={() => {
                    setMood(m);
                    setOwn('');
                    Haptics.selectionAsync().catch(() => {});
                  }}
                  style={[st.mood, on && { backgroundColor: 'rgba(255,255,255,0.1)' }]}
                  accessibilityLabel={t.moods[m]}
                >
                  {sty === 'art' ? (
                    <Image source={ART[m]} style={{ width: 40, height: 40 }} />
                  ) : (
                    <Text style={{ fontSize: fitFont(KAO[m], cellW - 10, 14), fontWeight: '800', color: D.ink, height: 40, lineHeight: 40 }} numberOfLines={1}>{ltr(KAO[m])}</Text>
                  )}
                  <Text style={{ fontSize: 11, fontWeight: '800', color: on ? D.ink : D.sub }} numberOfLines={1}>{t.moods[m]}</Text>
                </Pressable>
              );
            })}
          </View>
          {sty === 'kao' ? (
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <Pressable onPress={() => setShowMine(!showMine)} style={[st.kaoBtn, { flex: 1, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 999 }, !!own && { backgroundColor: D.ink }]} accessibilityRole="button">
                <Text style={{ fontSize: 14, fontWeight: '900', color: own ? D.bg : D.ink }} numberOfLines={1}>
                  {own ? ltr(own) : `${t.kaoList}${mine.length ? `（${mine.length}）` : ''}`}  {showMine ? '▴' : '▾'}
                </Text>
              </Pressable>
              <Pressable onPress={addNew} style={[st.kaoBtn, { width: 54, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 999 }]} accessibilityLabel={t.kaoNew}>
                <Text style={{ fontSize: 20, fontWeight: '900', color: D.ink, lineHeight: 22 }}>＋</Text>
              </Pressable>
            </View>
          ) : null}
          {sty === 'kao' && showMine ? (
            mine.length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {mine.map((k) => (
                  <Pressable
                    key={k}
                    onPress={() => {
                      setOwn(own === k ? '' : k);
                      Haptics.selectionAsync().catch(() => {});
                    }}
                    onLongPress={() => forget(k)}
                    delayLongPress={400}
                    style={[st.kaoChip, { backgroundColor: 'rgba(255,255,255,0.07)' }, own === k && { backgroundColor: D.ink }]}
                  >
                    <Text style={{ fontSize: 14, fontWeight: '800', color: own === k ? D.bg : D.ink }} numberOfLines={1}>{ltr(k)}</Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text style={{ fontSize: 12, color: D.sub, textAlign: 'center' }}>{t.kaoEmpty}</Text>
            )
          ) : null}
        </>
      ) : tab === 'doodle' ? (
        <DoodlePad ref={pad} plus={plus} needPlus={() => needPlus(t.penPlus)} />
      ) : (
        <View style={{ alignItems: 'center', gap: 8, paddingVertical: 6 }}>
          {stamp ? <Image source={{ uri: stamp.uri }} style={{ width: 120, height: 120, borderRadius: 16 }} /> : null}
          <Btn label={t.pickImage} onPress={pick} light />
          <Text style={{ fontSize: 12, color: D.sub }}>{t.pickNote}</Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          {n > 20 ? <Text style={{ position: 'absolute', top: -20, left: 4, color: C.danger, fontSize: 12, fontWeight: '800' }}>{t.over20(n)}</Text> : null}
          <TextInput value={word} onChangeText={setWord} placeholder={t.word} placeholderTextColor="#B5AEBB" style={[st.dInput, { paddingVertical: 11 }]} returnKeyType="send" onSubmitEditing={send} />
        </View>
        <Pressable onPress={send} disabled={busy || n > 20} style={[st.dSend, (busy || n > 20) && { opacity: 0.4 }]} accessibilityRole="button">
          {busy ? <ActivityIndicator color={D.bg} /> : <Text style={{ color: D.bg, fontWeight: '900', fontSize: 16 }}>{t.send}</Text>}
        </Pressable>
      </View>
    </View>
  );
}

/* ---------- 落書き ---------- */
// 送る落書きの大きさ（画素）。端末の画面より小さくして、送れない・ウィジェットに出ないを防ぐ
const DOODLE_W = 720;
const DOODLE_H = 626;
type DoodleHandle = { dirty: () => boolean; capture: () => Promise<string | null>; clear: () => void };
/** 書き出した落書き（端末の倍率で大きい）を 720×626 画素に縮める。縮められなければそのまま送る */
async function shrinkDoodle(b64: string): Promise<string> {
  try {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const f = new FSFile(Paths.cache, `doodle_${Date.now()}.png`);
    f.write(bytes);
    const ctx = ImageManipulator.manipulate(f.uri);
    ctx.resize({ width: DOODLE_W, height: DOODLE_H });
    const img = await ctx.renderAsync();
    const out = await img.saveAsync({ format: SaveFormat.PNG, base64: true });
    try { f.delete(); } catch {}
    return out.base64 || b64;
  } catch {
    return b64;
  }
}

const DoodlePad = React.forwardRef<DoodleHandle, { plus: boolean; needPlus: () => void }>(function DoodlePad({ plus, needPlus }, ref) {
  const [lines, setLines] = useState<{ d: string; c: string; w: number }[]>([]);
  const cur = useRef<{ d: string; c: string; w: number } | null>(null);
  const [, force] = useState(0);
  const [pen, setPen] = useState(PENS_FREE[0]);
  const [width, setWidth] = useState(WIDTHS[1]);
  const shot = useRef<any>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => {
          const { locationX: x, locationY: y } = e.nativeEvent;
          cur.current = { d: `M${x.toFixed(1)} ${y.toFixed(1)} L${(x + 0.1).toFixed(1)} ${y.toFixed(1)}`, c: penRef.current, w: widthRef.current };
          force((n) => n + 1);
        },
        onPanResponderMove: (e) => {
          const { locationX: x, locationY: y } = e.nativeEvent;
          if (cur.current) cur.current.d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
          force((n) => n + 1);
        },
        onPanResponderRelease: () => {
          const c = cur.current;
          cur.current = null;
          if (c) setLines((l) => [...l, c]);
        },
      }),
    [],
  );
  const penRef = useRef(pen);
  penRef.current = pen;
  const widthRef = useRef(width);
  widthRef.current = width;
  React.useImperativeHandle(ref, () => ({
    dirty: () => lines.length > 0,
    clear: () => setLines([]),
    capture: async () => {
      try {
        // react-native-svg の画像書き出し（PNG・base64）
        return await new Promise<string | null>((resolve) => {
          const svg = shot.current;
          if (!svg?.toDataURL) return resolve(null);
          const done = setTimeout(() => resolve(null), 8000);
          // 大きさは書いた枠と同じにする（iOS は枠の大きさで描くので、違う大きさを指定すると絵が左に寄ったり右が切れたりする）
          svg.toDataURL(
            (b64: string) => {
              clearTimeout(done);
              resolve(b64 ? b64.replace(/^data:image\/png;base64,/, '') : null);
            },
            { width: box.w, height: box.h },
          );
        }).then((b64) => (b64 ? shrinkDoodle(b64) : null));
      } catch {
        return null;
      }
    },
  }));
  const pens = plus ? PENS_PLUS : PENS_FREE;
  return (
    <View style={{ gap: 8 }}>
      <View
        style={{ aspectRatio: 1.15, borderRadius: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, overflow: 'hidden' }}
        onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        {...responder.panHandlers}
      >
        <Svg ref={shot} width="100%" height="100%" viewBox={box.w ? `0 0 ${box.w} ${box.h}` : undefined}>
          {/* 背景は透明で書き出す（ロック画面のウィジェットは画像を単色で表示するので、白い背景があると白い四角になってしまう） */}
          {[...lines, ...(cur.current ? [cur.current] : [])].map((l, i) => (
            <Path key={i} d={l.d} stroke={l.c} strokeWidth={l.w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          ))}
        </Svg>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, alignItems: 'center' }}>
        {pens.map((c, i) => {
          const locked = !plus && i >= PENS_FREE.length;
          return (
            <Pressable key={c} onPress={() => (locked ? needPlus() : setPen(c))} style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c, borderWidth: pen === c ? 3 : 1, borderColor: pen === c ? C.accent : C.line, opacity: locked ? 0.35 : 1 }} accessibilityLabel={t.pen} />
          );
        })}
        {plus ? <View style={{ width: 1, height: 22, backgroundColor: C.line }} /> : null}
        {(plus ? WIDTHS : []).map((w, i) => (
          <Pressable key={w} onPress={() => (!plus && i !== 1 ? needPlus() : setWidth(w))} style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: width === w ? C.soft : 'transparent', opacity: !plus && i !== 1 ? 0.35 : 1 }}>
            <View style={{ width: w + 2, height: w + 2, borderRadius: w, backgroundColor: C.ink }} />
          </Pressable>
        ))}
        <Pressable onPress={() => setLines([])} style={[st.pill, { backgroundColor: C.soft }]}>
          <Text style={{ fontWeight: '800', color: C.sub }}>{t.clear}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
});

/* ---------- グループ ---------- */
function GroupSheet({ g, me, apply, close, say, onPerson }: { g: Group; me: User; apply: (s: Sync) => void; close: () => void; say: (m: string) => void; onPerson: (u: User) => void }) {
  const [name, setName] = useState(g.name);
  const muted = !!g.muted;
  const save = async () => {
    const n = name.trim();
    if (!n || n === g.name) return close();
    try {
      apply(await api.renameGroup(g.id, n));
      close();
    } catch {
      say(t.network);
    }
  };
  const invite = () => Share.share({ message: t.inviteMsg(g.name, api.inviteUrl(g.code), g.code) });
  return (
    <ScrollView contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
      <Text style={st.h3}>{t.groupSettings}</Text>
      <Text style={st.label}>{t.groupName}</Text>
      <TextInput value={name} onChangeText={setName} maxLength={12} style={st.input} />
      <Text style={st.note}>{t.renameNote}</Text>
      <Btn label={t.save} onPress={save} />
      <Text style={st.label}>{`${t.members}（${g.members.length}/5）`}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {g.members.map((m) => (
          <Pressable key={m.id} disabled={m.id === me.id} onPress={() => onPerson(m)} style={[st.pill, { backgroundColor: vivid(m.color) }]}>
            <Text style={{ fontWeight: '900', color: '#141217' }}>{m.id === me.id ? `${m.name}（${t.you}）` : m.name}</Text>
          </Pressable>
        ))}
      </View>
      {g.members.length < 5 ? (
        <View style={{ gap: 8 }}>
          <Btn label={t.invite} onPress={invite} />
          <Pressable
            onPress={async () => {
              await Clipboard.setStringAsync(g.code);
              say(t.copied);
            }}
            style={{ alignItems: 'center' }}
          >
            <Text style={{ fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 20, fontWeight: '800', letterSpacing: 3, color: C.ink }}>{g.code}</Text>
            <Text style={st.note}>{t.copyCode}</Text>
          </Pressable>
        </View>
      ) : null}
      <Btn
        light
        label={muted ? t.unmute : t.mute}
        onPress={async () => {
          try {
            apply(await api.muteGroup(g.id, !muted));
            say(muted ? t.unmuted : t.mutedNote);
          } catch {
            say(t.network);
          }
        }}
      />
      <Btn
        light
        danger
        label={t.leave}
        onPress={() =>
          Alert.alert(t.leaveConfirm, g.name, [
            { text: t.cancel, style: 'cancel' },
            {
              text: t.leave,
              style: 'destructive',
              onPress: async () => {
                try {
                  apply(await api.leaveGroup(g.id));
                  close();
                } catch {
                  say(t.network);
                }
              },
            },
          ])
        }
      />
    </ScrollView>
  );
}

function NewGroupSheet({ s, plus, apply, close, say, onMade, needPlus }: { s: Sync; plus: boolean; apply: (s: Sync) => void; close: () => void; say: (m: string) => void; onMade: (id: string) => void; needPlus: () => void }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const limit = !plus && s.groups.length >= 2;
  const make = async () => {
    if (limit) return needPlus();
    setBusy(true);
    try {
      const r = await api.createGroup(name.trim());
      apply(r);
      onMade(r.group.id);
      close();
      registerPush(true);
      registerRefresh();
    } catch (e: any) {
      if (e?.status === 402) needPlus();
      else say(t.network);
    }
    setBusy(false);
  };
  const join = async () => {
    if (limit) return needPlus();
    setBusy(true);
    try {
      const r = await api.joinGroup(code.trim());
      apply(r);
      onMade(r.group.id);
      say(t.joined(r.group.name));
      close();
      registerPush(true);
      registerRefresh();
    } catch (e: any) {
      say(e?.status === 404 ? t.badCode : e?.status === 409 ? t.full : e?.status === 402 ? t.groupsPlus : t.network);
    }
    setBusy(false);
  };
  return (
    <ScrollView contentContainerStyle={{ gap: 10 }} keyboardShouldPersistTaps="handled">
      <Text style={st.h3}>{t.makeGroup}</Text>
      <TextInput value={name} onChangeText={setName} placeholder={t.groupNamePh} placeholderTextColor="#B5AEBB" maxLength={12} style={st.input} />
      <Btn label={t.create} onPress={make} disabled={!name.trim() || busy} />
      <Text style={[st.h3, { marginTop: 14 }]}>{t.joinByCode}</Text>
      <TextInput value={code} onChangeText={setCode} placeholder={t.code} placeholderTextColor="#B5AEBB" autoCapitalize="none" autoCorrect={false} maxLength={16} style={st.input} />
      <Btn label={t.join} onPress={join} disabled={code.trim().length < 4 || busy} light />
      {limit ? <Text style={st.note}>{t.groupsPlus}</Text> : null}
    </ScrollView>
  );
}

function JoinSheet({ code, s, plus, apply, close, say, onJoined, needPlus }: { code: string; s: Sync; plus: boolean; apply: (s: Sync) => void; close: () => void; say: (m: string) => void; onJoined: (id: string) => void; needPlus: () => void }) {
  const [info, setInfo] = useState<{ name: string; count: number; full: boolean; joined: boolean } | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    api.inviteInfo(code).then(setInfo).catch((e) => setErr(e?.status === 404 ? t.badCode : t.network));
  }, [code]);
  const join = async () => {
    if (!plus && s.groups.length >= 2) return needPlus();
    try {
      const r = await api.joinGroup(code);
      apply(r);
      onJoined(r.group.id);
      say(t.joined(r.group.name));
      close();
      registerPush(true);
      registerRefresh();
    } catch (e: any) {
      say(e?.status === 409 ? t.full : e?.status === 402 ? t.groupsPlus : t.network);
    }
  };
  return (
    <View style={{ gap: 12, alignItems: 'center' }}>
      <Sticker p={{ id: 'j', g: '', from: '', kind: 'kao', mood: 'miss', kao: KAO.miss, word: '', img: null, at: 0 }} color={SERVER_COLORS[2]} size={110} tilt={-3} />
      {err ? <Text style={{ color: C.danger }}>{err}</Text> : !info ? <ActivityIndicator color={C.accent} /> : (
        <>
          <Text style={[st.h3, { textAlign: 'center' }]}>{t.joinQ(info.name)}</Text>
          <Text style={st.note}>{`${info.count}/5`}</Text>
          {info.joined ? <Btn label={t.close} onPress={close} /> : info.full ? <Text style={{ color: C.danger }}>{t.full}</Text> : <Btn label={t.join} onPress={join} />}
        </>
      )}
      <Btn label={t.cancel} onPress={close} light />
    </View>
  );
}

/* ---------- カレンダー ---------- */
function CalendarSheet({ g, me, plus, fav, needPlus, close }: { g: Group; me: User; plus: boolean; fav: Post | null; needPlus: () => void; close: () => void }) {
  const today = new Date();
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [day, setDay] = useState(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
  const [days, setDays] = useState<Set<string>>(new Set());
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [users, setUsers] = useState<Record<string, User>>({});
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  useEffect(() => {
    setPosts(null);
    const from = day.getTime();
    api
      .history(g.id, from, from + 86400e3)
      .then((r) => {
        setPosts(r.posts);
        setUsers(r.users);
        setDays(new Set(r.days));
      })
      .catch(() => setPosts([]));
  }, [day.getTime(), g.id]);
  const old = (d: Date) => (Date.now() - d.getTime()) / 86400e3 > FREE_DAYS;
  const first = month.getDay();
  const n = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array(first).fill(null), ...Array.from({ length: n }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  return (
    <ScrollView contentContainerStyle={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Pressable onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} style={st.iconBtn}><Text style={st.h3}>‹</Text></Pressable>
        <Text style={[st.h3, { flex: 1, textAlign: 'center' }]}>{t.monthTitle(month.getFullYear(), month.getMonth() + 1)}</Text>
        <Pressable onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} style={st.iconBtn}><Text style={st.h3}>›</Text></Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {t.week.map((w) => (
          <Text key={w} style={{ width: '14.28%', textAlign: 'center', fontSize: 11, color: C.sub, fontWeight: '800' }}>{w}</Text>
        ))}
        {cells.map((d, i) => {
          if (!d) return <View key={'e' + i} style={{ width: '14.28%', height: 40 }} />;
          const on = key(d) === key(day);
          const future = d.getTime() > today.getTime();
          return (
            <Pressable key={i} disabled={future} onPress={() => (old(d) && !plus ? needPlus() : setDay(d))} style={{ width: '14.28%', height: 40, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.ink : 'transparent' }}>
                <Text style={{ color: on ? C.onInk : future ? '#4A4553' : old(d) && !plus ? '#B5AEBB' : C.ink, fontWeight: '800' }}>{d.getDate()}</Text>
              </View>
              {days.has(key(d)) ? <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: C.accent, marginTop: -2 }} /> : null}
            </Pressable>
          );
        })}
      </View>
      <Text style={st.label}>{t.dayTitle(day.getMonth() + 1, day.getDate(), t.week[day.getDay()])}</Text>
      {posts === null ? <ActivityIndicator color={C.accent} /> : posts.length === 0 ? <Text style={st.note}>{t.noPosts}</Text> : (
        posts.map((p) => {
          const mine = p.from === me.id;
          const u = users[p.from] || g.members.find((m) => m.id === p.from);
          return (
            <View key={p.id} style={{ flexDirection: mine ? 'row-reverse' : 'row', gap: 8, alignItems: 'flex-end' }}>
              <MoodTile p={p} color={u?.color || '#ccc'} size={52} />
              <View style={{ maxWidth: '70%', alignItems: mine ? 'flex-end' : 'flex-start' }}>
                <Text style={{ fontSize: 11, color: C.sub }}>{`${mine ? t.you : u?.name || '?'} · ${new Date(p.at).getHours()}:${String(new Date(p.at).getMinutes()).padStart(2, '0')}`}</Text>
                <Text style={{ fontSize: 15, color: C.ink }}>{label(p)}</Text>
              </View>
            </View>
          );
        })
      )}
      {fav && plus ? (
        <View style={{ marginTop: 10, gap: 6 }}>
          <Text style={st.label}>{t.yourFav}</Text>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <MoodTile p={fav} color="#F27A5E" size={56} />
            <Text style={{ color: C.ink }}>{label(fav)}</Text>
          </View>
        </View>
      ) : null}
      <Text style={st.note}>{t.calNote}</Text>
      <Btn label={t.close} onPress={close} light />
    </ScrollView>
  );
}

/* ---------- 人（通報・ブロック・お気に入り） ---------- */
function PersonSheet({ u, post, plus, isBlocked, apply, close, say, onFav, needPlus }: { u: User; post?: Post; plus: boolean; isBlocked: boolean; apply: (s: Sync) => void; close: () => void; say: (m: string) => void; onFav: (p: Post) => void; needPlus: () => void }) {
  const [reporting, setReporting] = useState(false);
  return (
    <ScrollView contentContainerStyle={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <MoodTile p={post} color={u.color} size={56} />
        <Text style={st.h3}>{u.name}</Text>
      </View>
      {post && plus ? <Btn light label={t.favorite} onPress={() => onFav(post)} /> : null}
      {!reporting ? (
        <>
          <Btn light danger label={t.report} onPress={() => setReporting(true)} />
          <Btn
            light
            label={isBlocked ? t.unblock : t.block}
            onPress={async () => {
              try {
                apply(isBlocked ? await api.unblock(u.id) : await api.block(u.id));
                if (!isBlocked) say(t.blocked);
                close();
              } catch {
                say(t.network);
              }
            }}
          />
          {!isBlocked ? <Text style={st.note}>{t.blockNote}</Text> : null}
        </>
      ) : (
        <>
          <Text style={st.note}>{t.reportNote}</Text>
          {t.reportReasons.map((r) => (
            <Btn
              key={r}
              light
              label={r}
              onPress={async () => {
                try {
                  await api.report(post ? { post: post.id, reason: r } : { uid: u.id, reason: r });
                  say(t.reported);
                  close();
                } catch {
                  say(t.network);
                }
              }}
            />
          ))}
        </>
      )}
      <Btn label={t.close} onPress={close} light />
    </ScrollView>
  );
}

/* ---------- Plus ---------- */
function PlusSheet({ api: p, why, close, say }: { api: PlusApi; why?: string; close: () => void; say: (m: string) => void }) {
  const [sel, setSel] = useState<'year' | 'month'>('year');
  const was = useRef(p.plus);
  useEffect(() => {
    if (p.plus && !was.current) {
      say(t.plusThanks);
      close();
    }
    was.current = p.plus;
  }, [p.plus]);
  return (
    <ScrollView contentContainerStyle={{ gap: 10 }}>
      {why ? <Text style={{ color: '#B4632B', fontWeight: '800' }}>{why}</Text> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Image source={require('./assets/icon.png')} style={{ width: 44, height: 44, borderRadius: 11 }} />
        <Text style={[st.h3, { fontSize: 22 }]}>{t.plusTitle}</Text>
      </View>
      <Text style={{ color: C.sub, lineHeight: 21 }}>{t.plusLead}</Text>
      {t.plusF.map(([a, b]) => (
        <View key={a} style={{ backgroundColor: C.soft, borderRadius: 14, padding: 12 }}>
          <Text style={{ fontWeight: '900', color: C.ink }}>{a}</Text>
          <Text style={{ color: C.sub, fontSize: 13 }}>{b}</Text>
        </View>
      ))}
      {p.plus ? (
        <Btn label={t.manageSub} onPress={p.manage} light />
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['year', 'month'] as const).map((k) => (
              <Pressable key={k} onPress={() => setSel(k)} style={[st.plan, sel === k && { borderColor: C.accent, backgroundColor: '#FFF1EA' }]}>
                <Text style={{ fontWeight: '900', color: C.ink }}>{k === 'year' ? t.yearly : t.monthly}</Text>
                <Text style={{ color: C.ink }}>{k === 'year' ? (p.prices.year ? t.perYear(p.prices.year) : '—') : p.prices.month ? t.perMonth(p.prices.month) : '—'}</Text>
                {k === 'year' && p.prices.trial ? <Text style={{ color: C.accent, fontSize: 12, fontWeight: '800' }}>{t.trial}</Text> : null}
              </Pressable>
            ))}
          </View>
          <Btn label={sel === 'year' && p.prices.trial ? t.trial : 'Moodpeek Plus'} busy={p.busy} disabled={p.busy || !p.storeAvailable} onPress={() => p.buy(sel === 'year' ? SKU_YEAR : SKU_MONTH)} />
          <Btn label={t.restore} onPress={p.restore} light disabled={p.busy} />
        </>
      )}
      <Text style={[st.note, { lineHeight: 17 }]}>{t.subNote}</Text>
      <Text style={st.note}>
        <Text style={st.link} onPress={() => Linking.openURL(`${api.SERVER}/terms?lang=${LANG}`)}>{t.terms}</Text>
        {'  ·  '}
        <Text style={st.link} onPress={() => Linking.openURL(`${api.SERVER}/privacy?lang=${LANG}`)}>{t.privacy}</Text>
        {'  ·  '}
        <Text style={st.link} onPress={() => Linking.openURL(EULA_URL)}>EULA</Text>
      </Text>
      <Btn label={t.close} onPress={close} light />
    </ScrollView>
  );
}

/* ---------- 設定 ---------- */
function SettingsSheet({ s, apply, plusApi, theme, setTheme, close, say, needPlus, openPlus, onSignedOut, onWidgetGuide }: { s: Sync; apply: (s: Sync) => void; plusApi: PlusApi; theme: string; setTheme: (v: string) => void; close: () => void; say: (m: string) => void; needPlus: (why: string) => void; openPlus: () => void; onSignedOut: () => void; onWidgetGuide: () => void }) {
  const [name, setName] = useState(s.me.name);
  const [hourly, setHourly] = useState(false);
  const setLangNow = React.useContext(LangCtx);
  useEffect(() => {
    hourlyOn().then(setHourly);
  }, []);
  return (
    <ScrollView contentContainerStyle={{ gap: 10 }} keyboardShouldPersistTaps="handled">
      <Text style={st.h3}>{t.settings}</Text>
      {/* Plus（買う・中身を見る・購入の復元はここから） */}
      <Pressable onPress={openPlus} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.accent, borderRadius: 16, padding: 14 }} accessibilityRole="button">
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: '900', color: C.onInk }}>{t.plusTitle}</Text>
          <Text style={{ fontSize: 12, color: C.onInk, opacity: 0.75, marginTop: 2 }} numberOfLines={2}>{plusApi.plus ? '✓' : t.plusLead}</Text>
        </View>
        <Text style={{ fontSize: 22, fontWeight: '900', color: C.onInk }}>›</Text>
      </Pressable>
      <Pressable
        onPress={async () => {
          const v = !hourly;
          setHourly(v);
          if (v) await registerPush(true);
          await scheduleHourly(v);
        }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderRadius: 14, padding: 12 }}
        accessibilityRole="switch"
        accessibilityState={{ checked: hourly }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: '900', color: C.ink }}>{t.hourlyTitle}</Text>
          <Text style={{ fontSize: 12, color: C.sub, marginTop: 2 }}>{t.hourlyNote}</Text>
        </View>
        <View style={{ width: 46, height: 28, borderRadius: 14, backgroundColor: hourly ? '#3BB273' : 'rgba(255,255,255,0.15)', padding: 3, alignItems: hourly ? 'flex-end' : 'flex-start' }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff' }} />
        </View>
      </Pressable>
      <View style={{ backgroundColor: C.card, borderRadius: 14, padding: 12, gap: 8 }}>
        <Text style={{ fontSize: 14, fontWeight: '900', color: C.ink }}>{t.language}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {LANGS.map((l) => (
            <Pressable key={l.id} onPress={() => setLangNow(l.id)} accessibilityRole="button" accessibilityState={{ selected: l.id === LANG }} style={{ paddingVertical: 7, paddingHorizontal: 11, borderRadius: 16, backgroundColor: l.id === LANG ? C.ink : C.soft, borderWidth: 1, borderColor: l.id === LANG ? C.ink : C.line }}>
              <Text style={{ fontSize: 13, fontWeight: '800', color: l.id === LANG ? C.onInk : C.ink }}>{l.name}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Text style={st.label}>{t.name}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput value={name} onChangeText={setName} maxLength={12} style={[st.input, { flex: 1 }]} />
        <Btn
          label={t.save}
          disabled={!name.trim() || name.trim() === s.me.name}
          onPress={async () => {
            try {
              apply(await api.updateMe({ name: name.trim() }));
              say(t.saved);
            } catch {
              say(t.network);
            }
          }}
        />
      </View>
      {plusApi.plus ? (
        <>
          <Text style={st.label}>{t.theme}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {Object.entries(THEMES).map(([k, c]) => (
              <Pressable key={k} onPress={() => setTheme(k)} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c, borderWidth: theme === k ? 3 : 1, borderColor: theme === k ? C.accent : C.line }} accessibilityLabel={k} />
            ))}
          </View>
        </>
      ) : null}
      <Btn light label={t.wgHow} onPress={onWidgetGuide} />
      <LockRow say={say} />
      <XferBox say={say} />
      <Text style={st.label}>{t.blockedList}</Text>
      {s.blocked.length === 0 ? <Text style={st.note}>{t.none}</Text> : s.blocked.map((b) => (
        <View key={b.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ flex: 1, color: C.ink, fontWeight: '800' }}>{b.name}</Text>
          <Btn light label={t.unblock} onPress={async () => apply(await api.unblock(b.id).catch(() => s))} />
        </View>
      ))}
      <Btn light label={t.terms} onPress={() => Linking.openURL(`${api.SERVER}/terms?lang=${LANG}`)} />
      <Btn light label={t.privacy} onPress={() => Linking.openURL(`${api.SERVER}/privacy?lang=${LANG}`)} />
      <Btn light label={t.contact} onPress={() => Linking.openURL(withEnv(`${api.SERVER}/support?lang=${LANG}`, 'Moodpeek', LANG))} />
      <Btn
        light
        danger
        label={t.deleteData}
        onPress={() =>
          Alert.alert(t.deleteData, t.deleteConfirm, [
            { text: t.cancel, style: 'cancel' },
            {
              text: t.delete,
              style: 'destructive',
              onPress: async () => {
                try {
                  await api.deleteMe();
                  close();
                  onSignedOut();
                } catch {
                  say(t.network);
                }
              },
            },
          ])
        }
      />
      <Btn label={t.close} onPress={close} light />
    </ScrollView>
  );
}

/* ---------- 部品 ---------- */
function Btn({ label, onPress, disabled, busy, light, danger }: { label: string; onPress: () => void; disabled?: boolean; busy?: boolean; light?: boolean; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" style={({ pressed }) => [st.btn, light && { backgroundColor: C.soft }, (disabled || pressed) && { opacity: disabled ? 0.4 : 0.8 }]}>
      {busy ? <ActivityIndicator color={light ? C.ink : C.onInk} /> : <Text style={{ color: danger ? C.danger : light ? C.ink : C.onInk, fontWeight: '900', fontSize: 15 }}>{label}</Text>}
    </Pressable>
  );
}

// リアクション：顔文字8種類から1つ（もう一度押すと取り消し）。相手に通知が届く
function ReactSheet({ g, u, post, me, apply, close, say }: { g: Group; u: User; post: Post; me: string; apply: (s: Sync) => void; close: () => void; say: (m: string) => void }) {
  const mine = post.re?.find((x) => x.u === me)?.r;
  const myReply = post.rp?.find((x) => x.u === me)?.t || '';
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState('');
  const sendReply = async (v: string) => {
    if (busy) return;
    setBusy(true);
    try {
      apply(await api.reply(g.id, post.id, v));
      say(v ? t.replySent : t.reactRemove);
      close();
    } catch {
      say(t.network);
    } finally {
      setBusy(false);
    }
  };
  const send = async (r: number) => {
    if (busy) return;
    setBusy(true);
    try {
      apply(await api.react(g.id, post.id, r));
      close();
    } catch {
      say(t.network);
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <MoodTile p={post} color={u.color} size={48} />
        <Text style={st.h3}>{t.reactTo(u.name)}</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {api.REACTS.map((k, i) => (
          <Pressable
            key={k}
            onPress={() => send(mine === i ? -1 : i)}
            accessibilityRole="button"
            accessibilityState={{ selected: mine === i }}
            style={{ width: '23%', paddingVertical: 12, borderRadius: 14, alignItems: 'center', backgroundColor: mine === i ? C.ink : C.card, borderWidth: 1, borderColor: mine === i ? C.ink : C.line }}
          >
            <Text style={{ fontSize: 13, fontWeight: '800', color: mine === i ? C.onInk : C.ink }} numberOfLines={1} adjustsFontSizeToFit>{ltr(k)}</Text>
          </Pressable>
        ))}
      </View>
      {/* ひとことだけ返す：相手にだけ届く。チャットにはしない */}
      {myReply ? (
        <Pressable onPress={() => sendReply('')} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 14, backgroundColor: C.soft }} accessibilityRole="button">
          <Text style={{ flex: 1, color: C.ink, fontWeight: '700' }} numberOfLines={1}>{t.replyMine}: {myReply}</Text>
          <Text style={{ color: C.sub, fontSize: 12, fontWeight: '800' }}>{t.replyDel}</Text>
        </Pressable>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <TextInput
          value={text}
          onChangeText={(v) => setText(Array.from(v).slice(0, 20).join(''))}
          placeholder={t.replyPh}
          placeholderTextColor={C.sub}
          returnKeyType="send"
          onSubmitEditing={() => text.trim() && sendReply(text.trim())}
          style={{ flex: 1, height: 46, borderRadius: 23, paddingHorizontal: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, color: C.ink, fontSize: 15 }}
        />
        <Pressable onPress={() => text.trim() && sendReply(text.trim())} disabled={!text.trim() || busy} style={{ height: 46, paddingHorizontal: 18, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: text.trim() ? C.accent : C.soft }} accessibilityRole="button">
          <Text style={{ fontWeight: '900', color: text.trim() ? C.onInk : C.sub }}>{t.replySend}</Text>
        </Pressable>
      </View>
      {mine != null ? <Btn light label={t.reactRemove} onPress={() => send(-1)} /> : null}
      <Btn light label={t.close} onPress={close} />
    </View>
  );
}

// ウィジェットの置き方：ロック画面とホーム画面の手順を、小さな絵つきで
function WidgetGuide({ close, done }: { close: () => void; done: () => void }) {
  const Step = ({ n, text }: { n: number; text: string }) => (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
      <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: C.onInk, fontWeight: '900', fontSize: 13 }}>{n}</Text>
      </View>
      <Text style={{ flex: 1, fontSize: 14, color: C.ink, lineHeight: 20 }}>{text}</Text>
    </View>
  );
  return (
    <ScrollView contentContainerStyle={{ gap: 12 }}>
      <Text style={st.h3}>{t.wgTitle}</Text>
      {/* ロック画面の見本 */}
      <View style={{ alignSelf: 'center', width: 170, height: 150, borderRadius: 26, backgroundColor: '#2F3550', alignItems: 'center', paddingTop: 16, gap: 8 }}>
        <Text style={{ color: '#fff', fontSize: 40, fontWeight: '300' }}>9:41</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {['(^ω^)', '( ˘ω˘ )'].map((k) => (
            <View key={k} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff', borderStyle: 'dashed' }}>
              <Text style={{ color: '#fff', fontSize: 9, fontWeight: '900' }}>{k}</Text>
            </View>
          ))}
        </View>
      </View>
      <Text style={st.label}>{t.wgLockH}</Text>
      <Step n={1} text={t.wgLock1} />
      <Step n={2} text={t.wgLock2} />
      <Step n={3} text={t.wgLock3} />
      <Text style={st.label}>{t.wgHomeH}</Text>
      <Step n={1} text={t.wgHome1} />
      <Step n={2} text={t.wgHome2} />
      <Btn label={t.wgDone} onPress={done} />
      <Btn light label={t.close} onPress={close} />
    </ScrollView>
  );
}

const clock = (ms: number) => new Date(ms).toLocaleTimeString(LANG, { hour: 'numeric', minute: '2-digit' });
const st = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '900', color: C.sub, marginTop: 4 },
  note: { fontSize: 12, color: C.sub, lineHeight: 18 },
  link: { color: C.accent, fontWeight: '800' },
  h3: { fontSize: 19, fontWeight: '900', color: C.ink },
  input: { backgroundColor: C.soft, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: C.ink },
  btn: { backgroundColor: C.ink, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  pill: { borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 },
  iconBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  chip: { borderRadius: 999, paddingVertical: 9, paddingHorizontal: 16, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.card, maxWidth: 180 },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  chipT: { fontWeight: '900', color: C.ink, fontSize: 14 },
  mem: { width: '31.9%', backgroundColor: C.card, borderRadius: 20, padding: 8, alignItems: 'center', gap: 2 },
  kaoChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: C.soft },
  kaoBtn: { alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12, backgroundColor: C.soft },
  pushBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 18, padding: 12, marginBottom: 8, backgroundColor: '#FFE3D3' },
  focusBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: C.soft },
  dComp: { backgroundColor: D.card, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 14, paddingTop: 14, gap: 10 },
  dTab: { flex: 1, borderRadius: 999, paddingVertical: 9, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.07)' },
  dTabOn: { backgroundColor: D.ink },
  dTabT: { fontWeight: '900', color: D.sub, fontSize: 14 },
  dInput: { backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 999, paddingHorizontal: 18, paddingVertical: 12, fontSize: 16, color: D.ink },
  dSend: { backgroundColor: D.ink, borderRadius: 999, paddingHorizontal: 22, height: 48, alignItems: 'center', justifyContent: 'center' },
  tag: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#141217', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  tagT: { color: '#fff', fontWeight: '900', fontSize: 11.5, fontVariant: ['tabular-nums'] },
  nameTag: { position: 'absolute', alignSelf: 'center', backgroundColor: '#141217', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5, borderWidth: 2, borderColor: '#0B0A0F' },
  dIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  dNote: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 20, padding: 14, marginBottom: 12, backgroundColor: D.card },
  dNoteBtn: { fontSize: 13, fontWeight: '900', color: D.bg, backgroundColor: D.ink, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, overflow: 'hidden' },
  dock: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 34, paddingTop: 14, backgroundColor: 'rgba(11,10,15,0.94)' },
  shutter: { width: 80, height: 80, borderRadius: 40, borderWidth: 4, borderColor: '#FFE14D', alignItems: 'center', justifyContent: 'center' },
  shutterIn: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFE14D', alignItems: 'center', justifyContent: 'center' },
  dRound: { width: 52, height: 52, borderRadius: 26, backgroundColor: D.card, alignItems: 'center', justifyContent: 'center' },
  reactBadge: { position: 'absolute', top: 0, right: 0, fontSize: 12, fontWeight: '900', color: D.bg, backgroundColor: D.ink, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 3, overflow: 'hidden' },
  replies: { backgroundColor: D.card, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 14 },
  together: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 6, paddingTop: 2, paddingBottom: 10 },
  focusRound: { width: 54, height: 54, borderRadius: 27, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  focusChip: { flex: 1, paddingVertical: 11, borderRadius: 999, backgroundColor: C.soft, alignItems: 'center' },
  focusGo: { backgroundColor: '#FFE14D', borderRadius: 999, height: 56, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  focusOpt: { width: '47.5%', paddingVertical: 18, borderRadius: 18, backgroundColor: C.card, alignItems: 'center' },
  meRow: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 22, padding: 10, marginBottom: 8, backgroundColor: C.card },
  meChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingVertical: 3, paddingLeft: 4, paddingRight: 12, maxWidth: '70%' },
  comp: { backgroundColor: C.card, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 14, paddingTop: 12, gap: 9, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: -4 } },
  tab: { flex: 1, borderRadius: 14, paddingVertical: 9, alignItems: 'center', backgroundColor: C.soft },
  tabOn: { backgroundColor: C.ink },
  tabT: { fontWeight: '900', color: C.sub, fontSize: 14 },
  seg: { flex: 1, borderRadius: 999, paddingVertical: 5, alignItems: 'center', borderWidth: 1, borderColor: C.line },
  segOn: { backgroundColor: C.ink, borderColor: C.ink },
  segT: { fontWeight: '800', color: C.sub, fontSize: 13 },
  mood: { width: '25%', alignItems: 'center', borderRadius: 14, paddingVertical: 3 },
  send: { backgroundColor: C.ink, borderRadius: 16, paddingHorizontal: 20, height: 48, alignItems: 'center', justifyContent: 'center' },
  toast: { position: 'absolute', alignSelf: 'center', backgroundColor: C.ink, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 18 },
  dim: { flex: 1, backgroundColor: 'rgba(0,0,0,.3)' },
  sheet: { maxHeight: '88%', backgroundColor: C.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20 },
  plan: { flex: 1, borderWidth: 2, borderColor: C.line, borderRadius: 16, padding: 12, gap: 2, backgroundColor: C.card },
});
