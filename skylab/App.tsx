import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, Image, ImageBackground, Linking, Modal, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import * as A from 'astronomy-engine';
import Svg, { Circle, Defs, LinearGradient as SvgLG, Path, Rect, Stop } from 'react-native-svg';
import * as S from './src/sky';
import { usePlus, Paywall, LockedCard, firstTimeShown, pw } from './src/plus';
import { AdBanner } from './src/ads';
import { useUsage } from './src/usage';
import { Compass } from './src/compass';
import { tonight as tonightSky } from './src/stars';
import { x as xt, OTHER_KINDS } from './src/extra';
import { y as yt } from './src/more';
import { MeteorCounter } from './src/counter';
import { NearbyCard } from './src/nearby';
import { SkyView } from './src/skyview';
import { BirthdaySky } from './src/birthday';
import { syncWidget } from './src/widgetSync';
import { feedbackStart, noteGood, withEnv } from './src/feedback';
import { t, fmtTime, fmtDay, fmtDayTime, compassL, showerName, apiLang, setLang, lang, LANGS, Lang, DOT, rng, par, setTZ, ymdIn } from './src/i18n';

const DEFAULT_PREFS = { aurora: true, golden: true, stars: true, events: true, sunset: false, quiet: false, qFrom: 0, qTo: 6, digest: false };
// 通知を止める時間帯に入っているか（qFrom〜qTo時。日をまたいでもよい）
const inQuiet = (p: typeof DEFAULT_PREFS, h: number) => !!p.quiet && p.qFrom !== p.qTo && (p.qFrom < p.qTo ? h >= p.qFrom && h < p.qTo : h >= p.qFrom || h < p.qTo);
const deviceTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } };
// 通知の「見えた・見えなかった」ボタンから送れる現象（サーバーの報告で使える名前）
const ACT_KEYS = ['aurora', 'goldenhour', 'stars', 'sunset', 'meteor'];
const SERVERS = ['https://tripfold.net/skylab', 'https://skylab.160-251-171-249.sslip.io'];
const WEB = 'https://tripfold.net/skylab';
const C = { bg: '#07080D', card: 'rgba(255,255,255,0.06)', cardSolid: '#14161F', line: 'rgba(255,255,255,0.09)', text: '#F4F5FA', sub: '#8E93A8', accent: '#A9C1FF', good: '#5CF2A6', fair: '#FFD36B', poor: '#7D8196', exp: '#C9A5FF', bar: '#A9C1FF' };
// 現象ごとの色（大きな数字・タグ・光の色に使う）
const TINT: Record<string, string> = { aurora: '#5CF2A6', meteor: '#A9C1FF', sunset: '#FF8A5B', sunrise: '#FFB36B', rainbow: '#FFD36B', stars: '#C3B5FF', milkyway: '#D7C9FF', goldenhour: '#FFC56B', bluehour: '#6FA8FF', moon: '#E8E4D8' };
const tint = (k: string) => TINT[k] || C.accent;
let fadeId = 0;
// 写真の下側を背景色に溶かす（文字を読みやすくする）
function Fade({ color = C.bg, from = 0.3, to = 0.97 }: { color?: string; from?: number; to?: number }) {
  const id = useMemo(() => 'fade' + ++fadeId, []);
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none" preserveAspectRatio="none" viewBox="0 0 1 1">
      <Defs><SvgLG id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={color} stopOpacity={0} /><Stop offset={String(from)} stopColor={color} stopOpacity={0} /><Stop offset="1" stopColor={color} stopOpacity={to} /></SvgLG></Defs>
      <Rect x="0" y="0" width="1" height="1" fill={`url(#${id})`} />
    </Svg>
  );
}
// 線のアイコン（絵文字をやめて、どの端末でも同じ見た目に）
function Ic({ name, size = 22, color = C.text }: { name: 'home' | 'cal' | 'eye' | 'set' | 'bell' | 'pin' | 'close' | 'scope' | 'past'; size?: number; color?: string }) {
  const p = { stroke: color, strokeWidth: 1.9, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && <><Path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 5.5V7.5M5.3 9.3l1.4 1.4M18.7 9.3l-1.4 1.4" {...p} /></>}
      {name === 'cal' && <><Rect x="3.5" y="5" width="17" height="15.5" rx="3.5" {...p} /><Path d="M3.5 10h17M8 3.5v3M16 3.5v3" {...p} /></>}
      {name === 'eye' && <><Path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" {...p} /><Circle cx="12" cy="12" r="2.8" {...p} /></>}
      {name === 'set' && <><Path d="M4 7h9M18 7h2M4 17h3M12 17h8" {...p} /><Circle cx="15.5" cy="7" r="2.3" {...p} /><Circle cx="9.5" cy="17" r="2.3" {...p} /></>}
      {name === 'bell' && <><Path d="M6.5 16v-5a5.5 5.5 0 0 1 11 0v5l1.5 2h-14z" {...p} /><Path d="M10 20.5a2 2 0 0 0 4 0" {...p} /></>}
      {name === 'pin' && <><Path d="M12 21s-6.5-5.8-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.2-6.5 11-6.5 11z" {...p} /><Circle cx="12" cy="10" r="2.3" {...p} /></>}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...p} />}
      {/* 空にかざす：スマホの枠と星座の線 */}
      {name === 'scope' && <><Rect x="6" y="2.5" width="12" height="19" rx="3" {...p} /><Path d="M9 15.5l2.5-4.5 3 2 1-4.5" {...p} /><Circle cx="9" cy="15.5" r="0.9" {...p} /><Circle cx="11.5" cy="11" r="0.9" {...p} /><Circle cx="14.5" cy="13" r="0.9" {...p} /><Circle cx="15.5" cy="8.5" r="0.9" {...p} /></>}
      {/* あの日の夜空：三日月と小さな星 */}
      {name === 'past' && <><Path d="M15.5 4.5a7.5 7.5 0 1 0 4 13.5 6 6 0 1 1-4-13.5z" {...p} /><Path d="M18 6.5v3M16.5 8h3" {...p} /></>}
    </Svg>
  );
}
const LV_COLOR: Record<string, string> = { '3': C.good, '2': C.fair, '1': C.poor, '0': '#6B7099', '-1': '#6B7099' };
const SCENE: Record<string, any> = {
  sunset: require('./assets/scenes/sunset.jpg'), sunrise: require('./assets/scenes/sunrise.jpg'), rainbow: require('./assets/scenes/rainbow.jpg'),
  stars: require('./assets/scenes/stars.jpg'), milkyway: require('./assets/scenes/milkyway.jpg'), aurora: require('./assets/scenes/aurora.jpg'),
  goldenhour: require('./assets/scenes/goldenhour.jpg'), bluehour: require('./assets/scenes/bluehour.jpg'), moon: require('./assets/scenes/moon.jpg'),
  meteor: require('./assets/scenes/meteor.jpg'), eclipse: require('./assets/scenes/eclipse.jpg'),
};
const SERIF = Platform.OS === 'ios' ? 'Georgia' : 'serif';

Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });

// 送信（観測の報告など）が時間切れのときは、届いている可能性があるので別の住所でやり直さない（同じ報告が2つになり、学習のデータがずれるのを防ぐ）
async function api(path: string, init?: RequestInit, ms = 20000) {
  let last: any;
  const write = (init?.method || 'GET').toUpperCase() !== 'GET';
  for (const base of SERVERS) {
    const ac = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; ac.abort(); }, ms);
    try {
      const r = await fetch(base + path, { ...init, signal: ac.signal, headers: { 'Content-Type': 'application/json' } });
      clearTimeout(timer);
      if (r.status >= 500) throw new Error('server ' + r.status);
      return await r.json();
    } catch (e) {
      clearTimeout(timer);
      last = e;
      if (write && timedOut) break;
    }
  }
  throw last;
}
// サーバーが天気を取れなかったとき（提供元の回数制限など）は、端末から直接 Open-Meteo に取りに行く（サーバーと同じ形にまとめる）
const W_MODELS = ['ecmwf_ifs025', 'icon_seamless', 'gfs_seamless'];
const W_VARS = ['cloud_cover', 'cloud_cover_low', 'cloud_cover_mid', 'cloud_cover_high', 'precipitation', 'showers', 'visibility', 'temperature_2m'];
async function directWeather(lat: number, lon: number) {
  const q = `latitude=${lat.toFixed(1)}&longitude=${lon.toFixed(1)}&hourly=${W_VARS.join(',')}&models=${W_MODELS.join(',')}&timezone=GMT&forecast_days=3&past_hours=2`;
  const ac = new AbortController(); const timer = setTimeout(() => ac.abort(), 15000);
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?' + q, { signal: ac.signal });
    if (!r.ok) return null;
    const H = (await r.json()).hourly; if (!H?.time) return null;
    const from = Date.now() - 3 * 3600e3, lim = Date.now() + 72 * 3600e3;
    const hours = H.time.map((tm: string, i: number) => {
      const o: any = { t: tm + ':00Z' };
      for (const v of W_VARS) {
        const xs = W_MODELS.map((m) => H[v + '_' + m]?.[i]).filter((x: any) => x != null) as number[];
        o[v] = xs.length ? { mean: Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10, min: Math.min(...xs), max: Math.max(...xs), n: xs.length } : null;
        // 雲量はモデルごとの値も持つ（晴れ間の確率をモデル別の表で較正するため）
        if (v === 'cloud_cover' && o[v]) o[v].by = Object.fromEntries(W_MODELS.map((m) => [m, H[v + '_' + m]?.[i]]).filter((e) => e[1] != null));
      }
      return o;
    }).filter((o: any) => { const x = Date.parse(o.t); return x >= from && x <= lim; });
    return hours.length ? { models: W_MODELS, hours, retrieved_at: new Date().toISOString() } : null;
  } catch { return null; } finally { clearTimeout(timer); }
}
async function userId() {
  let id = await AsyncStorage.getItem('uid');
  if (!id) { id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); await AsyncStorage.setItem('uid', id); }
  return id;
}

type Loc = { lat: number; lon: number; name: string; tz?: string };
type Tab = 'home' | 'calendar' | 'report' | 'settings';

let lastTab: 'home' | 'calendar' | 'report' | 'settings' = 'home';
export default function App() {
  const [lng, setLng] = useState<Lang | null>(null);
  useEffect(() => { feedbackStart(); }, []);
  useEffect(() => { AsyncStorage.getItem('lang').then((l) => { if (l && LANGS.some((x) => x.id === l)) setLang(l as Lang); setLng(lang); }); }, []);
  const change = (l: Lang) => { setLang(l); AsyncStorage.setItem('lang', l).catch(() => {}); setLng(l); };
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {lng && <Main key={lng} onLang={change} />}
    </SafeAreaProvider>
  );
}

function Main({ onLang }: { onLang: (l: Lang) => void }) {
  const [tab, setTabRaw] = useState<Tab>(lastTab);
  const setTab = (x: Tab) => { lastTab = x; setTabRaw(x); };
  const [loc, setLoc] = useState<Loc | null>(null);
  const locRef = useRef<Loc | null>(null);
  locRef.current = loc;
  const [locErr, setLocErr] = useState(false);
  const [data, setData] = useState<S.SkyData | null>(null);
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState(false);
  const [at, setAt] = useState<Date | null>(null);
  const [report, setReport] = useState<{ key: string; item?: S.Item } | null>(null);
  const [detail, setDetail] = useState<S.Item | null>(null);
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [meta, setMeta] = useState<{ issued_at?: string }>({});
  const [picker, setPicker] = useState(false);
  const prem = usePlus();
  useUsage(prem.plus, prem.known);
  const [pay, setPay] = useState(false);
  const [counter, setCounter] = useState<{ exp?: number } | null>(null);
  const [skyv, setSkyv] = useState<{ target?: string | null } | null>(null);
  const [bday, setBday] = useState(false);
  const [uid, setUid] = useState('');
  useEffect(() => { userId().then(setUid).catch(() => {}); }, []);
  // 流れ星カウンターの結果を、報告として送る（数・分）
  const sendCount = async (count: number, minutes: number) => {
    if (!loc) return;
    const u = await userId();
    api('/api/report', { method: 'POST', body: JSON.stringify({ user: u, phenomenon: 'meteor', outcome: count > 0 ? 'seen' : 'looked_not_seen', lat: loc.lat, lon: loc.lon, at: new Date().toISOString(), count, minutes, app: 'ios-' + (Constants.expoConfig?.version || ''), engine: S.ENGINE_VERSION, issued_at: meta.issued_at }) }).catch(() => {});
    if (count > 0) noteGood();
    const prev = JSON.parse((await AsyncStorage.getItem('reports')) || '[]');
    await AsyncStorage.setItem('reports', JSON.stringify([{ k: 'meteor', o: count > 0 ? 'seen' : 'looked_not_seen', n: count, m: minutes, at: new Date().toISOString() }, ...prev].slice(0, 200)));
  };

  useEffect(() => { AsyncStorage.getItem('prefs').then((s) => s && setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(s) })); }, []);

  const locate = useCallback(async (force = false) => {
    setLocErr(false);
    if (!force) {
      const saved = await AsyncStorage.getItem('place');
      if (saved) { setLoc(JSON.parse(saved)); return; }
    } else await AsyncStorage.removeItem('place');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { setLocErr(true); return; }
      const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      let name = '';
      try { const g = (await Location.reverseGeocodeAsync(p.coords))[0]; name = [g?.city || g?.subregion || g?.region, g?.isoCountryCode].filter((v, i, a) => v && a.indexOf(v) === i).join(', '); } catch {}
      setLoc({ lat: p.coords.latitude, lon: p.coords.longitude, name });
    } catch { setLocErr(true); }
  }, []);
  useEffect(() => { locate(); }, [locate]);
  // 旅行などで場所が変わったときのために、アプリに戻ったら現在地を取り直す（場所を選んでいるときはそのまま。30分に1回まで）
  const lastLocate = useRef(Date.now());
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (st) => {
      if (st !== 'active' || Date.now() - lastLocate.current < 30 * 60e3) return;
      if (await AsyncStorage.getItem('place')) return;
      lastLocate.current = Date.now();
      locate();
    });
    return () => sub.remove();
  }, [locate]);

  useEffect(() => { setTZ(loc?.tz); }, [loc]);
  // 場所が変わったら、前の場所のデータは消してから読み直す（取得に失敗したとき前の場所の結果が残らないように）
  const dataKey = useRef('');
  const load = useCallback(async () => {
    if (!loc) return;
    const k = `${loc.lat.toFixed(3)},${loc.lon.toFixed(3)}`;
    if (dataKey.current !== k) { setData(null); setAt(null); }
    setBusy(true); setErr(false);
    try {
      let j: any = null;
      try { j = await api(`/api/sky?lat=${loc.lat.toFixed(3)}&lon=${loc.lon.toFixed(3)}`); } catch {}
      const weather = j?.weather?.hours?.length ? j.weather : await directWeather(loc.lat, loc.lon);
      if (!j && !weather) throw new Error('offline');
      dataKey.current = k;
      // 近くの空港の観測（いまの空）を、今〜3時間先の予報に混ぜる
      setData(S.applyObs({ weather, aurora: j?.aurora ?? null, kp_forecast: j?.kp_forecast ?? null, calibration: j?.calibration ?? null, obs: j?.obs ?? null }));
      setMeta({ issued_at: j?.issued_at ?? new Date().toISOString() });
      setAt(new Date());
    } catch { setErr(true); }
    setBusy(false);
  }, [loc]);
  useEffect(() => { load(); }, [load]);
  // 開いている間は 5 分ごと（オーロラ予報の更新に合わせる）、画面に戻ったときはすぐ読み直す
  useEffect(() => {
    const i = setInterval(() => AppState.currentState === 'active' && load(), 5 * 60e3);
    const sub = AppState.addEventListener('change', (st) => st === 'active' && load());
    return () => { clearInterval(i); sub.remove(); };
  }, [load]);

  useEffect(() => {
    if (!loc) return;
    (async () => {
      const uid = await userId();
      let token: string | null = null;
      if (Object.values(prefs).some(Boolean)) {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status === 'granted' && prefs.aurora && prem.plus) {
          try { token = (await Notifications.getExpoPushTokenAsync({ projectId: Constants.expoConfig?.extra?.eas?.projectId })).data; } catch {}
        }
      }
      api('/api/register', { method: 'POST', body: JSON.stringify({ user: uid, token, lat: loc.lat, lon: loc.lon, lang: apiLang(), aurora: prefs.aurora && prem.plus, quiet: prefs.quiet ? [prefs.qFrom, prefs.qTo] : null, tz: deviceTz() }) }).catch(() => {});
    })();
  }, [loc, prefs.aurora, prefs.quiet, prefs.qFrom, prefs.qTo, prem.plus]);

  // 通知の「見えた・見えなかった」ボタン：押すだけで観測の報告になる（予報の答え合わせに使う）
  useEffect(() => {
    Notifications.setNotificationCategoryAsync('sky', [
      { identifier: 'seen', buttonTitle: t.actSeen, options: { opensAppToForeground: true } },
      { identifier: 'missed', buttonTitle: t.actMissed, options: { opensAppToForeground: true } },
    ]).catch(() => {});
    const handle = async (r: Notifications.NotificationResponse | null) => {
      if (!r || (r.actionIdentifier !== 'seen' && r.actionIdentifier !== 'missed')) return;
      const id = r.notification.request.identifier;
      if ((await AsyncStorage.getItem('lastAct')) === id) return; // 同じ通知から2回送らない
      await AsyncStorage.setItem('lastAct', id);
      const d: any = r.notification.request.content.data || {};
      const key = d.k || (d.t === 'aurora' ? 'aurora' : '');
      if (!ACT_KEYS.includes(key)) return;
      const saved = await AsyncStorage.getItem('place');
      const here = saved ? JSON.parse(saved) : locRef.current;
      if (!here) return;
      const outcome = r.actionIdentifier === 'seen' ? 'seen' : 'looked_not_seen';
      const uid = await userId();
      api('/api/report', { method: 'POST', body: JSON.stringify({ user: uid, phenomenon: key, outcome, lat: here.lat, lon: here.lon, at: new Date().toISOString(), app: 'ios-' + (Constants.expoConfig?.version || ''), engine: S.ENGINE_VERSION, via: 'notification' }) }).catch(() => {});
      const prev = JSON.parse((await AsyncStorage.getItem('reports')) || '[]');
      await AsyncStorage.setItem('reports', JSON.stringify([{ k: key, o: outcome, at: new Date().toISOString() }, ...prev].slice(0, 200)));
      Alert.alert(t.reportThanks);
    };
    Notifications.getLastNotificationResponseAsync().then(handle).catch(() => {});
    const sub = Notifications.addNotificationResponseReceivedListener(handle);
    return () => sub.remove();
  }, []);

  const items = useMemo(() => {
    if (!loc || !data) return [];
    const now = new Date();
    return S.withProb([...S.today(loc.lat, loc.lon, data, now), ...S.goldenBlue(loc.lat, loc.lon, data.weather, now).slice(0, 2)], loc.lat, loc.lon, data, now);
  }, [loc, data]);
  useEffect(() => { if (loc && data) scheduleLocal(loc, items, prefs, prem.plus); }, [loc, items, prefs, prem.plus]);
  useEffect(() => { if (loc && data) syncWidget(items, loc); }, [loc, items]);
  // 初めて予報が出たときに一度だけ Plus（7日間無料）を案内する
  const plusRef = useRef(prem.plus);
  plusRef.current = prem.plus;
  useEffect(() => {
    if (!data) return;
    const id = setTimeout(async () => { if (!plusRef.current && !(await firstTimeShown())) setPay(true); }, 2500);
    return () => clearTimeout(id);
  }, [!!data]);

  const savePrefs = (p: typeof prefs) => { setPrefs(p); AsyncStorage.setItem('prefs', JSON.stringify(p)); };

  return (
    <View style={st.root}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <Header loc={loc} onPlace={() => setPicker(true)} onBell={() => setTab('settings')} />
        <View style={{ flex: 1 }}>
          {tab === 'home' && <Home loc={loc} locErr={locErr} locate={() => locate()} openPicker={() => setPicker(true)} data={data} err={err} busy={busy} at={at} items={items} reload={load} onOpen={setDetail}
            extra={loc ? (
              <>
                <NearbyCard lat={loc.lat} lon={loc.lon} user={uid} fetchJson={(p) => api(p)} style={[st.card, { marginTop: 12 }]} textStyle={st.line} smallStyle={st.small} accent={C.accent} />
                <View style={[st.row, { gap: 10, marginTop: 12 }]}>
                  <Pressable onPress={() => setSkyv({})} style={[st.card, st.row, { flex: 1, marginTop: 0, gap: 10 }]}><Ic name="scope" size={24} color={C.accent} /><Text style={[st.line, { flex: 1 }]} numberOfLines={2}>{yt().skyview}</Text><Text style={st.chev}>›</Text></Pressable>
                </View>
              </>
            ) : null} />}
          {tab === 'calendar' && (loc ? <Calendar loc={loc} onReport={(key) => setReport({ key })} onPast={() => setBday(true)} /> : <Center><ActivityIndicator color={C.accent} /></Center>)}
          {tab === 'report' && <ReportTab items={items} onReport={(key, item) => setReport({ key, item })} />}
          {tab === 'settings' && <Settings prefs={prefs} setPrefs={savePrefs} onLang={onLang} plus={prem.plus} onPlus={() => setPay(true)} />}
        </View>
      </SafeAreaView>
      <AdBanner hide={!prem.known || prem.plus} style={{ marginTop: 0, borderRadius: 0 }} />
      <TabBar tab={tab} setTab={setTab} />
      <Paywall visible={pay} onClose={() => setPay(false)} prem={prem} />
      <Detail it={detail} data={data} loc={loc} plus={prem.plus} onPlus={() => { setDetail(null); setTimeout(() => setPay(true), 350); }} onClose={() => setDetail(null)} onReport={(it) => { setDetail(null); setReport({ key: it.key, item: it }); }}
        onCount={(exp) => { setDetail(null); setTimeout(() => setCounter({ exp }), 350); }} onSky={(target) => { setDetail(null); setTimeout(() => setSkyv({ target }), 350); }} />
      <MeteorCounter open={!!counter} expected={counter?.exp} place={loc?.name} onClose={() => setCounter(null)} onDone={(n, m) => sendCount(n, m)} />
      {loc && <SkyView open={!!skyv} lat={loc.lat} lon={loc.lon} target={skyv?.target} onClose={() => setSkyv(null)} />}
      <BirthdaySky open={bday} here={loc} onClose={() => setBday(false)} fetchJson={(p) => api(p)} C={C} />
      <ReportSheet r={report} loc={loc} issuedAt={meta.issued_at} onClose={() => setReport(null)} />
      <PlacePicker open={picker} onClose={() => setPicker(false)} onPick={async (l) => { setPicker(false); if (l) { await AsyncStorage.setItem('place', JSON.stringify(l)); setLoc(l); } else locate(true); }} />
    </View>
  );
}

// 前のバージョンで保存した「Japan, Japan」のような名前も重ねて出さない
const dedupePlace = (n?: string) => (n ? n.split(', ').filter((v, i, a) => a.indexOf(v) === i).join(', ') : n);
const Center = ({ children }: any) => <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>{children}</View>;

function Header({ loc, onPlace, onBell }: { loc: Loc | null; onPlace: () => void; onBell: () => void }) {
  return (
    <View style={st.header}>
      <View style={st.row}>
        <Text style={st.logo}>SkyLabo</Text>
        <View style={{ flex: 1 }} />
        <Pressable onPress={onPlace} style={st.placeChip} accessibilityRole="button">
          <Ic name="pin" size={15} color={C.text} />
          <Text style={st.placeText} numberOfLines={1}>{loc ? dedupePlace(loc.name) || `${loc.lat.toFixed(2)}, ${loc.lon.toFixed(2)}` : '…'}</Text>
        </Pressable>
        <Pressable onPress={onBell} style={st.iconBtn} hitSlop={8} accessibilityRole="button"><Ic name="bell" size={19} /></Pressable>
      </View>
    </View>
  );
}

function TabBar({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const tabs: [Tab, 'home' | 'cal' | 'eye' | 'set', string][] = [['home', 'home', t.home], ['calendar', 'cal', t.calendar], ['report', 'eye', t.reportTab], ['settings', 'set', t.settings]];
  // 浮いたカプセルのタブ。選んでいるものだけ白く、名前を出す
  return (
    <SafeAreaView edges={['bottom']} style={st.tabWrap}>
      <View style={st.tabbar}>
        {tabs.map(([k, icon, label]) => {
          const on = tab === k;
          return (
            <Pressable key={k} onPress={() => setTab(k)} style={[st.tab, on && st.tabOn]} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: on }}>
              <Ic name={icon} size={20} color={on ? '#0B0D14' : C.sub} />
              {on && <Text style={st.tabTextOn} numberOfLines={1}>{label}</Text>}
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const pctText = (p?: number | null) => (p == null ? '—' : t.pct(p));
const ORDER = ['meteor', 'sunset', 'rainbow', 'stars', 'milkyway', 'aurora', 'sunrise', 'goldenhour', 'bluehour'];
const title = (it: S.Item) => (it.key === 'meteor' && it.extra?.shower ? showerName(it.extra.shower) : t.names[it.key]);

function Home(p: { loc: Loc | null; locErr: boolean; locate: () => void; openPicker: () => void; data: S.SkyData | null; err: boolean; busy: boolean; at: Date | null; items: S.Item[]; reload: () => void; onOpen: (i: S.Item) => void; extra?: React.ReactNode }) {
  if (p.locErr && !p.loc) return <Center><Text style={st.sub}>{t.noLoc}</Text><Btn label={t.searchCity} onPress={p.openPicker} /><Btn label={t.retry} onPress={p.locate} ghost /></Center>;
  if (!p.loc) return <Center><ActivityIndicator color={C.accent} /><Text style={[st.sub, { marginTop: 12 }]}>{t.locating}</Text></Center>;
  if (!p.data && p.err) return <Center><Text style={st.sub}>{t.offline}</Text><Btn label={t.retry} onPress={p.reload} /></Center>;
  if (!p.data) return <Center><ActivityIndicator color={C.accent} /><Text style={[st.sub, { marginTop: 12 }]}>{t.loading}</Text></Center>;
  const live = p.items.filter((i) => !(i.end && i.end.getTime() < Date.now()));
  const sorted = [...live].sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
  // おすすめ：確率が最も高いもの（同じなら優先順）。見込みが小さいときは出さない
  // 研究段階（信頼度 低）のものは、確かなものが無いときだけ選ぶ
  const cands = [...sorted].filter((i) => (i.p ?? 0) >= 0.3).sort((a, b) => (b.p ?? 0) - (a.p ?? 0));
  // オーロラは めったに見られないので、「良い」以上で見込みがあるときは いちばんに出す
  const aur = cands.find((i) => i.key === 'aurora' && i.level >= 2);
  // 流星群の極大の夜で、1時間に10個以上見込めるときも いちばんに出す（年に数回しかない）
  const met = cands.find((i) => i.key === 'meteor' && i.level >= 2);
  const pick = aur || met || cands.find((i) => i.conf !== 'low') || cands[0];
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 28 }} refreshControl={<RefreshControl refreshing={p.busy} onRefresh={p.reload} tintColor={C.accent} />}>
      <Text style={st.h1}>{t.today}</Text>
      {/* いまの空：近くの空港の実際の観測。今〜3時間先の％はこれを優先して出している */}
      {p.data.obs ? (() => {
        const o = p.data.obs!;
        const k = S.obsKind(o);
        const words = [k.wx && t.obsWx[k.wx], k.sky && t.obsSky[k.sky]].filter(Boolean).join(' · ');
        return words ? (
          <View style={st.obs}>
            <View style={st.obsDot} />
            <Text style={st.obsText} numberOfLines={1}><Text style={{ color: C.sub }}>{t.obsNow}  </Text>{words}</Text>
            <Text style={st.obsAt} numberOfLines={1}>{t.obsAt(o.id, fmtTime(new Date(o.at)), o.km)}</Text>
          </View>
        ) : null;
      })() : null}
      {pick && <Hero it={pick} onPress={() => p.onOpen(pick)} />}
      {p.extra}
      <View style={st.grid}>
        {sorted.filter((i) => i !== pick).map((it, i) => <Tile key={it.key + i} it={it} onPress={() => p.onOpen(it)} />)}
      </View>
      {p.at && <Text style={[st.small, { textAlign: 'center', marginTop: 14 }]}>{t.updated(fmtTime(p.at))}</Text>}
    </ScrollView>
  );
}

function when(it: S.Item) {
  const d = it.start || it.peak;
  if (!d) return '';
  const r = relDay(d);
  if (it.start && it.end && it.end.getTime() - it.start.getTime() >= 30 * 60e3) return `${r}${rng(fmtTime(it.start), fmtTime(it.end))}`;
  return `${r}${fmtTime(it.peak || it.start)}`;
}
function relDay(d: Date) {
  const a = new Date(); a.setHours(0, 0, 0, 0);
  const b = new Date(d); b.setHours(0, 0, 0, 0);
  const n = Math.round((b.getTime() - a.getTime()) / 86400e3);
  return n <= 0 ? '' : n === 1 ? `${t.tomorrow} ` : `${fmtDay(d)} `;
}
function ConfTag({ it }: { it: S.Item }) {
  if (!it.exp && it.conf !== 'low') return null;
  return <View style={st.expBadge}><Text style={st.expText}>⚗ {it.exp ? t.exp : t.conf[it.conf || 'low']}</Text></View>;
}

function Hero({ it, onPress }: { it: S.Item; onPress: () => void }) {
  const c = tint(it.key);
  return (
    <Pressable onPress={onPress} style={st.hero} accessibilityRole="button">
      <ImageBackground source={SCENE[it.key] || SCENE.stars} style={{ flex: 1 }} imageStyle={{ borderRadius: 30 }}>
        <Fade from={0.25} to={0.98} />
        <View style={st.heroIn}>
          <View style={st.row}>
            <View style={[st.pickPill, { backgroundColor: c }]}><Text style={st.pickText}>{t.pick}</Text></View>
            <View style={{ flex: 1 }} />
            <ConfTag it={it} />
          </View>
          <View style={{ flex: 1 }} />
          <Text style={st.heroTitle} numberOfLines={2}>{title(it)}</Text>
          {it.key === 'meteor' && it.extra?.vis != null && <Text style={[st.heroSub, { color: c }]}>{t.meteorVis(it.extra.vis)}</Text>}
          {/* 時間の文字が長いと大きな％とぶつかるので、％の下に出す */}
          <Text style={[st.heroPct, { color: c, marginTop: 6 }]} numberOfLines={1} adjustsFontSizeToFit>{pctText(it.p)}</Text>
          {(!!when(it) || it.dir != null) && (
            <View style={[st.row, { flexWrap: 'wrap', marginTop: 2, paddingBottom: 4 }]}>
              {!!when(it) && <Text style={st.heroMeta} numberOfLines={1}>{when(it)}</Text>}
              {it.dir != null && <Text style={[st.heroMeta, { color: C.sub, marginLeft: when(it) ? 10 : 0 }]} numberOfLines={1}>{t.dirSky(compassL(it.dir))}</Text>}
            </View>
          )}
        </View>
      </ImageBackground>
    </Pressable>
  );
}

// ほかの現象：写真のタイルを2列に並べる
function Tile({ it, onPress }: { it: S.Item; onPress: () => void }) {
  const c = LV_COLOR[String(it.level)];
  return (
    <Pressable onPress={onPress} style={st.tileWrap} accessibilityRole="button">
      <ImageBackground source={SCENE[it.key] || SCENE.stars} style={st.tile} imageStyle={{ borderRadius: 22 }}>
        <Fade from={0.15} to={0.95} />
        <View style={{ flex: 1, padding: 12 }}>
          <View style={st.row}>
            <View style={[st.lvDot, { backgroundColor: c }]} />
            <View style={{ flex: 1 }} />
            {it.exp && <Text style={[st.expText, { fontSize: 11 }]}>⚗</Text>}
          </View>
          <View style={{ flex: 1 }} />
          <Text style={[st.tilePct, { color: it.level >= 2 ? tint(it.key) : C.text }]}>{pctText(it.p)}</Text>
          <Text style={st.tileName} numberOfLines={1}>{title(it)}</Text>
          <Text style={st.tileSub} numberOfLines={1}>{when(it) || t.lv[String(it.level)]}{it.dir != null ? `${DOT()}${t.dirSky(compassL(it.dir))}` : ''}</Text>
        </View>
      </ImageBackground>
    </Pressable>
  );
}

function Bar({ v, color = C.bar }: { v: number; color?: string }) {
  return <View style={st.barBg}><View style={[st.barFg, { width: `${Math.round(Math.max(0, Math.min(1, v)) * 100)}%`, backgroundColor: color }]} /></View>;
}

// 今夜見える星座の目印・惑星（タップすると、そっちを向くためのコンパス）
function TonightSky({ loc, onSky }: { loc: Loc; onSky: (target?: string | null) => void }) {
  const list = useMemo(() => { try { return tonightSky(loc.lat, loc.lon); } catch { return []; } }, [loc.lat, loc.lon]);
  const [sel, setSel] = useState<string | null>(null);
  const cur = list.find((o) => o.key === sel);
  return (
    <View style={st.card}>
      <Text style={[st.h2, { marginBottom: 2 }]}>{xt().tonight}</Text>
      <Text style={[st.small, { marginBottom: 6 }]}>{list.length ? xt().tonightNote : xt().none}</Text>
      {list.map((o) => (
        <Pressable key={o.key} onPress={() => setSel(sel === o.key ? null : o.key)} style={[st.row, { paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line }]}>
          <Text style={{ fontSize: 16, width: 26, color: o.planet ? C.fair : C.text }}>{o.planet ? '●' : '✦'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={st.line}>{xt().sky[o.key] || o.key}</Text>
            <Text style={st.small}>{xt().when(fmtTime(o.best))}{DOT()}{t.dirSky(compassL(o.az))}{DOT()}{o.alt}°</Text>
          </View>
          <Text style={st.chev}>{sel === o.key ? '⌃' : '›'}</Text>
        </Pressable>
      ))}
      {cur && <View style={{ marginTop: 12 }}><Compass target={cur.az} alt={cur.alt} /><Btn label={yt().findThis(xt().sky[cur.key] || cur.key)} onPress={() => onSky(cur.key)} /></View>}
      {!cur && !!list.length && <Btn label={yt().skyview} onPress={() => onSky(null)} ghost />}
    </View>
  );
}

function Detail({ it, data, loc, plus, onPlus, onClose, onReport, onCount, onSky }: { it: S.Item | null; data: S.SkyData | null; loc: Loc | null; plus: boolean; onPlus: () => void; onClose: () => void; onReport: (i: S.Item) => void; onCount: (expected?: number) => void; onSky: (target?: string | null) => void }) {
  if (!it) return null;
  const x = it.extra || {};
  const notes: string[] = [];
  if (it.key === 'aurora') { if (x.maxKp != null) notes.push(t.kp(x.maxKp)); notes.push(t.auroraNote); }
  if (it.key === 'stars' || it.key === 'milkyway') notes.push(t.lightNote);
  if (it.key === 'milkyway' && x.reason === 'moon') notes.unshift(t.milkyMoon);
  if (it.key === 'stars' && x.nelm != null) notes.unshift(t.nelm(x.nelm));
  if (it.key === 'rainbow' && it.level === 0) notes.unshift(t.noRainbow);
  if (it.key === 'rainbow' && it.dir != null && it.level > 0) notes.unshift(t.rainbowAt(compassL(it.dir), x.top));
  if ((it.key === 'sunset' || it.key === 'sunrise') && x.tot != null && x.tot < 10) notes.unshift(t.clearSky);
  if (it.key === 'meteor') notes.unshift(t.meteorNote);
  const calibrated = !!data?.calibration;
  notes.push(it.exp ? t.probNoteExp : calibrated ? t.probNote : t.probNoteRaw);
  const hours = (data?.weather?.hours || []).filter((h) => { const d = Date.parse(h.t); return d >= Date.now() - 3600e3 && d <= Date.now() + 24 * 3600e3; });
  return (
    <Modal animationType="slide" visible onRequestClose={onClose} presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
          <ImageBackground source={SCENE[it.key] || SCENE.stars} style={{ height: 300 }}>
            <Fade from={0.35} to={1} />
            <View style={st.detailTop}>
              <Pressable onPress={onClose} style={st.iconBtn} accessibilityRole="button"><Ic name="close" size={18} /></Pressable>
              <View style={{ flex: 1 }} />
              <ConfTag it={it} />
            </View>
          </ImageBackground>
          <View style={{ padding: 18 }}>
            <Text style={st.h1}>{title(it)}</Text>
            {it.key === 'meteor' && x.vis != null && <Text style={[st.h2, { marginTop: 8, color: C.fair }]}>{t.meteorVis(x.vis)}</Text>}
            <Text style={[st.sub, { marginTop: 10 }]}>{t.prob(t.names[it.key])}</Text>
            <View style={[st.row, { alignItems: 'flex-end' }]}>
              <Text style={[st.bigPct, { color: tint(it.key) }]}>{pctText(it.p)}</Text>
              <Text style={[st.small, { marginLeft: 10, marginBottom: 12 }]}>{t.conf[it.conf || 'low']}</Text>
            </View>
            <Bar v={it.p ?? 0} color={tint(it.key)} />
            <View style={[st.card, st.row, { justifyContent: 'space-between' }]}>
              {([[t.startT, it.start], [t.peakT, it.peak], [t.endT, it.end]] as [string, Date | undefined][]).map(([l, d], i) => (
                <View key={i} style={{ alignItems: 'center', flex: 1 }}>
                  <Text style={st.small}>{l}</Text>
                  <Text style={[st.timeBig, i === 1 && { color: C.fair }]}>{d ? fmtTime(d) : '—'}</Text>
                </View>
              ))}
            </View>
            {it.dir != null && (
              <View style={st.card}>
                <View style={[st.row, { marginBottom: 10 }]}><Text style={[st.line, { flex: 1 }]}>{t.viewDir}</Text><Text style={st.h2}>{t.dirSky(compassL(it.dir))}{par(`${Math.round(it.dir)}°`)}</Text></View>
                <Compass target={it.dir} color={tint(it.key)} />
              </View>
            )}
            {it.key === 'meteor' && <Btn label={yt().count} onPress={() => onCount(x.vis ?? undefined)} />}
            {(it.key === 'stars' || it.key === 'milkyway' || it.key === 'meteor') && loc && <TonightSky loc={loc} onSky={onSky} />}
            {!!it.factors?.length && (
              <View style={st.card}>
                <Text style={[st.h2, { marginBottom: 4 }]}>{t.breakdown}</Text>
                {it.factors.map((f) => (
                  <View key={f.key} style={{ marginTop: 10 }}>
                    <View style={st.row}><Text style={[st.line, { flex: 1 }]}>{t.factor[f.key] || f.key}</Text><Text style={st.line}>{t.pct(f.v)}</Text></View>
                    <Bar v={f.v} />
                  </View>
                ))}
              </View>
            )}
            {!plus && (it.key === 'meteor' ? !!x.hours?.length : !!hours.length) && <LockedCard onOpen={onPlus} title={it.key === 'meteor' ? t.meteorHourly : t.hourly} />}
            {plus && it.key === 'meteor' && !!x.hours?.length && (
              <View style={st.card}>
                <Text style={[st.h2, { marginBottom: 10 }]}>{t.meteorHourly}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {(() => {
                    const mx = Math.max(10, ...x.hours.map((h: any) => h.vis ?? 0));
                    return x.hours.map((h: any) => (
                      <View key={h.t.getTime()} style={{ alignItems: 'center', width: 36 }}>
                        <Text style={[st.small, { marginBottom: 2 }]}>{h.vis ?? '—'}</Text>
                        <View style={{ height: 70, justifyContent: 'flex-end' }}><View style={{ width: 12, height: Math.max(3, ((h.vis ?? 0) / mx) * 70), backgroundColor: C.fair, borderRadius: 4 }} /></View>
                        <Text style={[st.small, { marginTop: 4 }]}>{h.t.getHours()}</Text>
                      </View>
                    ));
                  })()}
                </ScrollView>
              </View>
            )}
            {plus && !!hours.length && it.key !== 'meteor' && (
              <View style={st.card}>
                <Text style={[st.h2, { marginBottom: 10 }]}>{t.hourly}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {hours.map((h) => {
                    const lead = (Date.parse(h.t) - Date.now()) / 3600e3;
                    const pc = S.pClear(S.skyCloud(h), lead, data?.calibration ?? null, h, loc?.lat, loc?.lon).p;
                    return (
                      <View key={h.t} style={{ alignItems: 'center', width: 36 }}>
                        <View style={{ height: 70, justifyContent: 'flex-end' }}><View style={{ width: 12, height: Math.max(3, (pc ?? 0) * 70), backgroundColor: C.bar, borderRadius: 4 }} /></View>
                        <Text style={[st.small, { marginTop: 4 }]}>{new Date(h.t).getHours()}</Text>
                      </View>
                    );
                  })}
                </ScrollView>
              </View>
            )}
            {notes.map((n, i) => <Text key={i} style={[st.small, { marginTop: 8 }]}>{n}</Text>)}
            <Btn label={t.report} onPress={() => onReport(it)} />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

function ReportTab({ items, onReport }: { items: S.Item[]; onReport: (k: string, i?: S.Item) => void }) {
  const [mine, setMine] = useState<any[]>([]);
  useEffect(() => { const load = () => AsyncStorage.getItem('reports').then((s) => s && setMine(JSON.parse(s))); load(); const i = setInterval(load, 3000); return () => clearInterval(i); }, []);
  const keys = ['sunset', 'sunrise', 'rainbow', 'aurora', 'stars', 'milkyway', 'meteor', 'goldenhour', 'moon', 'halo', 'other'];
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
      <Text style={st.h1}>{t.reportTab}</Text>
      <View style={st.h1Line} />
      <Text style={[st.sub, { marginBottom: 8 }]}>{t.reportPrompt}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 }}>
        {keys.map((k) => (
          <Pressable key={k} onPress={() => onReport(k, items.find((i) => i.key === k))} style={st.repTile}>
            {SCENE[k] ? <Image source={SCENE[k]} style={st.repImg} /> : <View style={[st.repImg, { backgroundColor: C.cardSolid, alignItems: 'center', justifyContent: 'center' }]}><Text style={{ fontSize: 26, color: C.sub }}>{k === 'halo' ? '◎' : '＋'}</Text></View>}
            <Text style={st.repLabel}>{t.names[k]}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={st.h3}>{t.myReports}</Text>
      {!mine.length && <Text style={st.small}>{t.noReports}</Text>}
      {mine.slice(0, 30).map((r, i) => (
        <View key={i} style={[st.card, st.row]}>
          <Text style={[st.line, { flex: 1 }]}>{r.k === 'other' && r.kind ? xt().kinds[r.kind] || t.names.other : t.names[r.k] || r.k}</Text>
          <Text style={st.small}>{r.k === 'other' ? '' : r.n != null ? yt().result(r.n, r.m) + DOT() : t.outcomeName[r.o] + DOT()}{fmtDayTime(new Date(r.at))}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

type Ev = { d: Date; kind: string; title: string; sub: string; img: string };
function Calendar({ loc, onReport, onPast }: { loc: Loc; onReport: (k: string) => void; onPast: () => void }) {
  const now = useMemo(() => new Date(), []);
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [sel, setSel] = useState<number | null>(null);
  const events = useMemo<Ev[]>(() => {
    const out: Ev[] = [];
    for (const s of S.meteorShowers(loc.lat, loc.lon, now)) out.push({ d: s.best, kind: 'meteor', title: showerName(s), sub: `${t.evMeteor}${DOT()}${s.rate > 0 ? t.perHour(s.rate) : t.notHere}${DOT()}${t.moonLit(Math.round(s.moonFrac * 100))}`, img: 'meteor' });
    let tt = new Date(now.getTime() - 32 * 86400e3);
    for (let i = 0; i < 15; i++) {
      const f = A.SearchMoonPhase(180, tt, 40)!.date, n = A.SearchMoonPhase(0, tt, 40)!.date;
      const km = A.GeoMoon(f).Length() * A.KM_PER_AU;
      out.push({ d: f, kind: 'full', title: km < 360000 ? `${t.evFull}${par(t.supermoon)}` : t.evFull, sub: `${Math.round(km).toLocaleString()} km`, img: 'moon' });
      out.push({ d: n, kind: 'new', title: t.evNew, sub: '', img: 'stars' });
      tt = new Date(Math.max(f.getTime(), n.getTime()) + 86400e3);
    }
    for (const e of S.eclipses(loc.lat, loc.lon, now)) out.push({ d: e.peak, kind: 'eclipse', title: e.kind === 'lunar' ? t.lunar[e.type] : t.solar[e.type], sub: (e.visible ? t.visibleHere : t.notHere) + (e.kind === 'solar' ? DOT() + t.eclipseSafety : ''), img: 'eclipse' });
    return out.sort((a, b) => a.d.getTime() - b.d.getTime());
  }, [loc]);
  const first = new Date(ym.y, ym.m, 1), days = new Date(ym.y, ym.m + 1, 0).getDate();
  const offset = (first.getDay() + 6) % 7;
  const inMonth = events.filter((e) => { const p = ymdIn(e.d); return p.y === ym.y && p.m === ym.m; });
  const byDay = new Map<number, Ev[]>();
  inMonth.forEach((e) => { const k = ymdIn(e.d).d; byDay.set(k, [...(byDay.get(k) || []), e]); });
  const list = sel ? byDay.get(sel) || [] : inMonth;
  const shift = (k: number) => { const d = new Date(ym.y, ym.m + k, 1); setYm({ y: d.getFullYear(), m: d.getMonth() }); setSel(null); };
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
      <Text style={st.h1}>{t.calendar}</Text>
      <View style={st.h1Line} />
      <View style={st.card}>
        <View style={[st.row, { justifyContent: 'space-between', marginBottom: 8 }]}>
          <Pressable onPress={() => shift(-1)} hitSlop={12}><Text style={[st.h2, { fontSize: 22 }]}>‹</Text></Pressable>
          <Text style={st.h2}>{t.monthTitle(ym.y, ym.m + 1)}</Text>
          <Pressable onPress={() => shift(1)} hitSlop={12}><Text style={[st.h2, { fontSize: 22 }]}>›</Text></Pressable>
        </View>
        <View style={st.row}>{t.weekdays.map((w) => <Text key={w} style={[st.small, st.calCell, { textAlign: 'center' }]}>{w}</Text>)}</View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {Array.from({ length: offset }).map((_, i) => <View key={'e' + i} style={st.calCell} />)}
          {Array.from({ length: days }).map((_, i) => {
            const d = i + 1, ev = byDay.get(d);
            const nt = ymdIn(now), today = ym.y === nt.y && ym.m === nt.m && d === nt.d;
            return (
              <Pressable key={d} onPress={() => setSel(sel === d ? null : d)} style={st.calCell}>
                <View style={[st.calDay, today && { backgroundColor: C.accent }, sel === d && { borderColor: C.accent, borderWidth: 1 }]}>
                  <Text style={[st.line, { marginTop: 0, textAlign: 'center' }, today && { color: C.bg, fontWeight: '700' }]}>{d}</Text>
                </View>
                <View style={[st.calDot, !ev && { backgroundColor: 'transparent' }]} />
              </Pressable>
            );
          })}
        </View>
      </View>
      {list.map((e, i) => (
        <Pressable key={i} onPress={() => onReport(e.kind === 'meteor' ? 'meteor' : 'moon')} style={st.rowCard}>
          <Image source={SCENE[e.img]} style={st.thumb} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={st.small}>{fmtDayTime(e.d)}</Text>
            <Text style={st.h2}>{e.title}</Text>
            {!!e.sub && <Text style={st.rowSub} numberOfLines={3}>{e.sub}</Text>}
          </View>
        </Pressable>
      ))}
      <Text style={[st.small, { marginTop: 10 }]}>{t.smNote}</Text>
      {/* あの日の夜空（おまけ） */}
      <Pressable onPress={onPast} style={[st.row, { gap: 8, marginTop: 18, alignSelf: 'center', paddingVertical: 8 }]}>
        <Ic name="past" size={18} color={C.sub} />
        <Text style={[st.small, { textDecorationLine: 'underline' }]}>{yt().birthday}</Text>
      </Pressable>
    </ScrollView>
  );
}

function Settings({ prefs, setPrefs, onLang, plus, onPlus }: { prefs: typeof DEFAULT_PREFS; setPrefs: (p: any) => void; onLang: (l: Lang) => void; plus: boolean; onPlus: () => void }) {
  const [msg, setMsg] = useState('');
  const PLUS_KEYS = ['aurora', 'events'];
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={st.h1}>{t.settings}</Text>
      <View style={st.h1Line} />
      <Pressable onPress={onPlus} style={[st.card, st.row, { borderColor: C.fair, borderWidth: 1 }]}>
        <View style={{ flex: 1 }}>
          <Text style={[st.h2, { color: C.fair }]}>✦ {pw().title}</Text>
          <Text style={[st.small, { marginTop: 2 }]}>{plus ? pw().active : pw().sub}</Text>
        </View>
        <Text style={st.chev}>›</Text>
      </Pressable>
      <Text style={st.h3}>{t.notif}</Text>
      <View style={st.card}>
        {([['golden', t.goldenAlert], ['sunset', t.sunsetAlert], ['stars', t.starsAlert], ['aurora', t.auroraAlert], ['events', t.eventsAlert]] as const).map(([k, l], i) => (
          <View key={k} style={[st.row, i > 0 && { marginTop: 10 }]}>
            <Text style={[st.line, { flex: 1 }]}>{l}{!plus && PLUS_KEYS.includes(k) ? `  🔒 ${pw().badge}` : ''}</Text>
            <Switch value={(prefs as any)[k] && (plus || !PLUS_KEYS.includes(k))} onValueChange={(v) => (!plus && PLUS_KEYS.includes(k) ? onPlus() : setPrefs({ ...prefs, [k]: v }))} />
          </View>
        ))}
      </View>
      <View style={st.card}>
        <View style={st.row}><Text style={[st.line, { flex: 1 }]}>{t.digest}</Text><Switch value={!!prefs.digest} onValueChange={(v) => setPrefs({ ...prefs, digest: v })} /></View>
        <Text style={[st.small, { marginTop: 4 }]}>{t.digestNote}</Text>
      </View>
      <View style={st.card}>
        <View style={st.row}><Text style={[st.line, { flex: 1 }]}>{t.quietHours}</Text><Switch value={!!prefs.quiet} onValueChange={(v) => setPrefs({ ...prefs, quiet: v })} /></View>
        {prefs.quiet ? (
          <>
            <Text style={[st.small, { marginTop: 6 }]}>{t.quietRange(prefs.qFrom, prefs.qTo)}</Text>
            {([['qFrom', prefs.qFrom], ['qTo', prefs.qTo]] as const).map(([k, v]) => (
              <View key={k} style={[st.row, { marginTop: 8, gap: 8 }]}>
                <Pressable onPress={() => setPrefs({ ...prefs, [k]: (v + 23) % 24 })} style={st.stepBtn} hitSlop={6}><Text style={st.line}>−</Text></Pressable>
                <Text style={[st.line, { minWidth: 56, textAlign: 'center' }]}>{`${v}:00`}</Text>
                <Pressable onPress={() => setPrefs({ ...prefs, [k]: (v + 1) % 24 })} style={st.stepBtn} hitSlop={6}><Text style={st.line}>＋</Text></Pressable>
              </View>
            ))}
          </>
        ) : null}
      </View>
      <Text style={st.h3}>{t.language}</Text>
      <View style={[st.card, { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }]}>
        {LANGS.map((l) => (
          <Pressable key={l.id} onPress={() => onLang(l.id)} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, borderColor: l.id === lang ? C.accent : 'rgba(255,255,255,0.18)', backgroundColor: l.id === lang ? 'rgba(255,255,255,0.10)' : 'transparent' }}>
            <Text style={[st.line, l.id === lang && { color: C.accent, fontWeight: '700' }]}>{l.name}</Text>
          </Pressable>
        ))}
      </View>
      <View style={st.card}><Text style={st.line}>{t.about}</Text></View>
      {[[t.privacy, '/privacy'], [t.terms, '/terms'], [t.support, '/support']].map(([l, u]) => (
        <Pressable key={u} style={st.card} onPress={() => Linking.openURL(u === '/support' ? withEnv(`${WEB}${u}?lang=${apiLang()}`, 'SkyLabo', lang) : `${WEB}${u}?lang=${apiLang()}`)}><Text style={[st.line, { color: C.accent }]}>{l}</Text></Pressable>
      ))}
      <Pressable style={st.card} onPress={async () => { const uid = await userId(); await api('/api/delete', { method: 'POST', body: JSON.stringify({ user: uid }) }).catch(() => {}); await AsyncStorage.removeItem('reports'); setMsg(t.deleted); }}>
        <Text style={[st.line, { color: '#FF8A8A' }]}>{t.deleteData}</Text>
        {!!msg && <Text style={st.small}>{msg}</Text>}
      </Pressable>
      <Text style={[st.small, { textAlign: 'center', marginTop: 12 }]}>SkyLab {Constants.expoConfig?.version} ・ {S.ENGINE_VERSION}{'\n'}Weather: Open-Meteo (ECMWF, DWD ICON, NOAA GFS) ・ Aurora: NOAA SWPC</Text>
    </ScrollView>
  );
}

function ReportSheet({ r, loc, issuedAt, onClose }: { r: { key: string; item?: S.Item } | null; loc: Loc | null; issuedAt?: string; onClose: () => void }) {
  const [done, setDone] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<string | null>(null);
  const [strength, setStrength] = useState<number | null>(null);
  const [beauty, setBeauty] = useState<number | null>(null);
  const [kind, setKind] = useState<string | null>(null);
  const [note, setNote] = useState('');
  useEffect(() => { if (r) { setDone(null); setOutcome(null); setStrength(null); setBeauty(null); setKind(null); setNote(''); } }, [r]);
  if (!r) return null;
  const name = t.names[r.key] || r.key;
  const hasBeauty = ['sunset', 'sunrise', 'rainbow', 'aurora', 'goldenhour', 'bluehour', 'milkyway', 'stars', 'moon'].includes(r.key);
  const hasStrength = ['aurora', 'rainbow', 'meteor'].includes(r.key);
  const OUT: [string, string][] = [['seen', t.seen], ['looked_not_seen', t.lookedNot], ['clouded', t.clouded], ['not_observed', t.notObserved]];
  const isOther = r.key === 'other';
  const picked = outcome;
  const send = async () => {
    const outcome = isOther ? 'seen' : picked;
    if (!loc || !outcome || (isOther && !kind)) return;
    const uid = await userId();
    const it = r.item;
    const shown = it ? { level: it.level, p: it.p, conf: it.conf, exp: it.exp, factors: it.factors, extra: it.extra, start: it.start, peak: it.peak, end: it.end, dir: it.dir } : null;
    api('/api/report', { method: 'POST', body: JSON.stringify({ user: uid, phenomenon: r.key, outcome, lat: loc.lat, lon: loc.lon, at: new Date().toISOString(), strength: outcome === 'seen' ? strength : null, beauty: outcome === 'seen' ? beauty : null, kind: isOther ? kind : undefined, note: isOther && note.trim() ? note.trim().slice(0, 80) : undefined, app: 'ios-' + (Constants.expoConfig?.version || ''), engine: S.ENGINE_VERSION, issued_at: issuedAt, shown }) }).catch(() => {});
    if (outcome === 'seen') noteGood();
    const prev = JSON.parse((await AsyncStorage.getItem('reports')) || '[]');
    await AsyncStorage.setItem('reports', JSON.stringify([{ k: r.key, o: outcome, kind: isOther ? kind : undefined, at: new Date().toISOString() }, ...prev].slice(0, 200)));
    setDone(isOther ? xt().sent : outcome === 'seen' || outcome === 'looked_not_seen' ? t.thanks : t.thanksNo);
    setTimeout(onClose, 1400);
  };
  return (
    <Modal transparent animationType="slide" visible onRequestClose={onClose}>
      <Pressable style={st.backdrop} onPress={onClose} />
      <View style={st.sheet}>
        {done ? <Text style={[st.h2, { textAlign: 'center', marginVertical: 24 }]}>{done}</Text> : (
          <>
            <Text style={[st.h2, { textAlign: 'center', marginBottom: 14 }]}>{isOther ? xt().otherWhat : t.reportTitle(name)}</Text>
            {isOther && (
              <>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {OTHER_KINDS.map((k) => (
                    <Pressable key={k} onPress={() => setKind(k)} style={[st.chip, kind === k && st.chipOn]}><Text style={st.chipText}>{xt().kinds[k]}</Text></Pressable>
                  ))}
                </View>
                <TextInput value={note} onChangeText={(v) => setNote(v.slice(0, 80))} placeholder={xt().notePh} placeholderTextColor={C.sub} style={[st.input, { marginTop: 12 }]} maxLength={80} />
              </>
            )}
            {!isOther && OUT.map(([k, l]) => (
              <Pressable key={k} onPress={() => setOutcome(k)} style={[st.radio, outcome === k && st.radioOn]}>
                <View style={[st.radioDot, outcome === k && { backgroundColor: C.accent, borderColor: C.accent }]} />
                <Text style={st.line}>{l}</Text>
              </Pressable>
            ))}
            {outcome === 'seen' && hasStrength && (
              <View style={[st.row, { marginTop: 12 }]}>
                <Text style={[st.sub, { width: 64 }]}>{t.strength}</Text>
                {[t.weak, t.mid, t.strong].map((l, i) => (
                  <Pressable key={i} onPress={() => setStrength(i + 1)} style={[st.chip, strength === i + 1 && st.chipOn]}><Text style={st.chipText}>{l}</Text></Pressable>
                ))}
              </View>
            )}
            {outcome === 'seen' && hasBeauty && (
              <View style={[st.row, { marginTop: 12 }]}>
                <Text style={[st.sub, { width: 64 }]}>{t.beauty}</Text>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Pressable key={n} onPress={() => setBeauty(n)} hitSlop={6}><Text style={{ fontSize: 28, color: beauty != null && n <= beauty ? C.fair : 'rgba(255,255,255,0.2)', marginRight: 6 }}>★</Text></Pressable>
                ))}
              </View>
            )}
            <Btn label={t.report} onPress={send} disabled={isOther ? !kind : !outcome} />
          </>
        )}
      </View>
    </Modal>
  );
}

function PlacePicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (l: Loc | null) => void }) {
  const [q, setQ] = useState('');
  const [res, setRes] = useState<any[] | null>(null);
  const go = async () => { try { const j = await api(`/api/geo?q=${encodeURIComponent(q)}&lang=${apiLang()}`); setRes(j.results || []); } catch { setRes([]); } };
  return (
    <Modal transparent animationType="slide" visible={open} onRequestClose={onClose}>
      <Pressable style={st.backdrop} onPress={onClose} />
      <View style={[st.sheet, { maxHeight: '75%' }]}>
        <Btn label={t.useHere} onPress={() => onPick(null)} />
        <View style={[st.row, { marginTop: 14 }]}>
          <TextInput value={q} onChangeText={setQ} onSubmitEditing={go} placeholder={t.searchCity} placeholderTextColor={C.sub} style={st.input} returnKeyType="search" />
          <Pressable onPress={go} style={[st.smallBtn, { marginLeft: 8 }]}><Text style={st.line}>{t.search}</Text></Pressable>
        </View>
        <ScrollView style={{ marginTop: 8 }}>
          {res && !res.length && <Text style={[st.sub, { marginTop: 10 }]}>{t.noResults}</Text>}
          {(res || []).map((x, i) => (
            <Pressable key={i} onPress={() => onPick({ lat: x.lat, lon: x.lon, tz: x.tz || undefined, name: [x.name, x.country].filter((v, i, a) => v && a.indexOf(v) === i).join(', ') })} style={{ paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line }}>
              <Text style={st.line}>{x.name}</Text><Text style={st.small}>{[x.admin, x.country].filter((v) => v && v !== x.name).filter((v, i, a) => a.indexOf(v) === i).join(', ')}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

// 端末で予約する通知（天文の出来事は確実に計算できる。気象に左右されるものは、開いた時点の予報で予約し直す）
async function scheduleLocal(loc: Loc, items: S.Item[], prefs: typeof DEFAULT_PREFS, plus: boolean) {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') return;
    const now = Date.now();
    const plan: { at: Date; title: string; body: string; k?: string }[] = [];
    if (prefs.golden) for (const g of items.filter((x) => x.key === 'goldenhour' && x.start && x.start.getTime() > now + 60e3)) plan.push({ k: 'goldenhour', at: new Date(g.start!.getTime() - 10 * 60e3), title: t.names.goldenhour, body: `${rng(fmtTime(g.start), fmtTime(g.end))}${DOT()}${t.dirSky(compassL(g.dir))}${DOT()}${pctText(g.p)}` });
    const stars = items.find((i) => i.key === 'stars');
    if (prefs.stars && (stars?.p ?? 0) >= 0.6 && stars?.start && stars.start.getTime() > now) plan.push({ k: 'stars', at: stars.start, title: t.names.stars, body: `${pctText(stars.p)}${DOT()}${rng(fmtTime(stars.start), fmtTime(stars.end))}` });
    const ss = items.find((i) => i.key === 'sunset');
    if (prefs.sunset && (ss?.p ?? 0) >= 0.5 && ss?.peak) plan.push({ k: 'sunset', at: new Date(ss.peak.getTime() - 30 * 60e3), title: t.names.sunset, body: `${pctText(ss.p)}${par(t.exp)}${DOT()}${fmtTime(ss.peak)}${DOT()}${t.dirSky(compassL(ss.dir))}` });
    if (prefs.events) {
      // 流星群の通知は Plus。極大の夜は雲と月を入れた「見える数」で知らせる（2日先まで）。それより先は日付だけ
      const mt = items.find((i) => i.key === 'meteor');
      if (plus && mt?.peak && mt.peak.getTime() > now && (mt.extra?.vis ?? 0) >= 10) plan.push({ k: 'meteor', at: new Date(mt.peak.getTime() - 3 * 3600e3), title: showerName(mt.extra.shower), body: `${fmtTime(mt.peak)}${DOT()}${t.meteorVis(mt.extra.vis)}${DOT()}${pctText(mt.p)}` });
      if (plus) for (const m of S.meteorShowers(loc.lat, loc.lon, new Date())) if (!(mt && m.id === mt.extra?.shower?.id) && m.best.getTime() - now < 30 * 86400e3 && m.rate >= 10) plan.push({ k: 'meteor', at: new Date(m.best.getTime() - 3 * 3600e3), title: showerName(m), body: `${fmtTime(m.best)}${DOT()}${t.perHour(m.rate)}` });
      const mi = S.moonInfo(loc.lat, loc.lon, new Date());
      plan.push({ at: new Date(mi.full.getTime() - 6 * 3600e3), title: t.fullMoon, body: fmtDayTime(mi.full) });
      for (const e of S.eclipses(loc.lat, loc.lon, new Date())) if (e.visible && e.peak.getTime() - now < 60 * 86400e3) plan.push({ at: new Date(e.peak.getTime() - 24 * 3600e3), title: e.kind === 'lunar' ? t.lunar[e.type] : t.solar[e.type], body: fmtDayTime(e.peak) + (e.kind === 'solar' ? DOT() + t.eclipseSafety : '') });
    }
    // 1日1回まとめる：その日の朝8時〜翌朝8時の分を、朝8時に1つの通知で（過ぎていればすぐ近くの時刻に）
    if (prefs.digest) {
      const days = new Map<number, typeof plan>();
      for (const x of plan) {
        if (x.at.getTime() <= now + 60e3) continue;
        const d = new Date(x.at);
        if (d.getHours() < 8) d.setDate(d.getDate() - 1);
        d.setHours(8, 0, 0, 0);
        const k = d.getTime();
        days.set(k, [...(days.get(k) ?? []), x]);
      }
      const out = [...days.entries()].sort((a, b) => a[0] - b[0]).slice(0, 30);
      for (const [k, xs] of out) {
        const at = new Date(Math.max(k, now + 2 * 60e3));
        if (inQuiet(prefs, at.getHours())) at.setHours(prefs.qTo, 0, 0, 0);
        const body = xs.sort((a, b) => a.at.getTime() - b.at.getTime()).map((x) => `${fmtTime(x.at)} ${x.title}`).join('\n');
        await Notifications.scheduleNotificationAsync({ content: { title: t.digestTitle, body }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at } });
      }
      return;
    }
    for (const n of plan.filter((x) => x.at.getTime() > now + 60e3 && !inQuiet(prefs, x.at.getHours())).slice(0, 40)) {
      const act = n.k && ACT_KEYS.includes(n.k);
      await Notifications.scheduleNotificationAsync({ content: { title: n.title, body: n.body, data: n.k ? { k: n.k } : undefined, categoryIdentifier: act ? 'sky' : undefined }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.at } });
    }
  } catch {}
}

function Btn({ label, onPress, ghost, disabled }: { label: string; onPress: () => void; ghost?: boolean; disabled?: boolean }) {
  return (
    <Pressable onPress={disabled ? undefined : onPress} style={[st.btn, ghost && { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.line }, disabled && { opacity: 0.4 }]}>
      <Text style={[st.btnText, ghost && { color: C.text }]}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  tabWrap: { backgroundColor: C.bg, alignItems: 'center', paddingTop: 6, paddingBottom: 2 },
  tabOn: { backgroundColor: C.text },
  tabTextOn: { color: '#0B0D14', fontSize: 13.5, fontWeight: '800' },
  heroIn: { flex: 1, padding: 18 },
  heroSub: { fontSize: 15, fontWeight: '800', marginTop: 6 },
  heroMeta: { color: '#fff', fontSize: 15, fontWeight: '800' },
  pickPill: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999 },
  pickText: { color: '#0B0D14', fontSize: 12.5, fontWeight: '900' },
  obs: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: C.card, marginBottom: 10 },
  obsDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.good },
  obsText: { color: C.text, fontSize: 14, fontWeight: '700', flexShrink: 1 },
  obsAt: { color: C.sub, fontSize: 11.5, marginLeft: 'auto', flexShrink: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5, marginTop: 5 },
  tileWrap: { width: '50%', padding: 5 },
  tile: { height: 184, borderRadius: 22, overflow: 'hidden', backgroundColor: C.cardSolid },
  lvDot: { width: 9, height: 9, borderRadius: 5 },
  tilePct: { fontSize: 34, fontWeight: '900', letterSpacing: -1.5, fontVariant: ['tabular-nums'] },
  tileName: { color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 1 },
  tileSub: { color: 'rgba(255,255,255,0.72)', fontSize: 12, marginTop: 2 },
  stepBtn: { width: 40, height: 34, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  root: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 8 },
  logo: { color: C.text, fontSize: 25, fontWeight: '900', letterSpacing: -0.8 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.09)', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  placeChip: { flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: 190, height: 40, paddingHorizontal: 13, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.09)' },
  placeText: { color: C.text, fontSize: 14, fontWeight: '700', flexShrink: 1 },
  h1: { color: C.text, fontSize: 34, fontWeight: '900', letterSpacing: -1, marginTop: 6, marginBottom: 10 },
  h1Line: { display: 'none' },
  h2: { color: C.text, fontSize: 17, fontWeight: '800' },
  h3: { color: C.sub, fontSize: 14, fontWeight: '600', marginTop: 22, marginBottom: 4 },
  sub: { color: C.sub, fontSize: 14 },
  small: { color: C.sub, fontSize: 12, lineHeight: 17 },
  small2: { color: '#fff', fontSize: 12, fontWeight: '600', opacity: 0.9 },
  line: { color: C.text, fontSize: 14, lineHeight: 21, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center' },
  card: { backgroundColor: C.card, borderRadius: 22, padding: 16, marginTop: 12 },
  hero: { height: 460, borderRadius: 30, overflow: 'hidden', backgroundColor: C.cardSolid },
  heroShade: { flex: 1, padding: 16, backgroundColor: 'rgba(8,10,30,0.25)', justifyContent: 'space-between' },
  heroTitle: { color: '#fff', fontSize: 42, fontWeight: '900', letterSpacing: -1.5, lineHeight: 46 },
  heroPanel: { flexDirection: 'row', backgroundColor: 'rgba(12,16,44,0.72)', borderRadius: 16, padding: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.2)' },
  heroLabel: { color: C.sub, fontSize: 11 },
  heroValue: { color: '#fff', fontSize: 18, fontWeight: '700', marginTop: 1 },
  heroPct: { fontSize: 88, fontWeight: '900', letterSpacing: -4, lineHeight: 92, fontVariant: ['tabular-nums'] },
  rowCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 22, padding: 10, marginTop: 10 },
  thumb: { width: 96, height: 64, borderRadius: 12 },
  rowSub: { color: C.sub, fontSize: 13, marginTop: 3 },
  pctPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1, marginLeft: 6 },
  pctPillText: { fontSize: 14, fontWeight: '700' },
  chev: { color: C.sub, fontSize: 22, marginLeft: 6, marginRight: 2 },
  expBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(10,10,20,0.55)' },
  expText: { color: C.exp, fontSize: 12, fontWeight: '700' },
  tabbar: { flexDirection: 'row', gap: 4, padding: 6, borderRadius: 999, backgroundColor: '#171922', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.12)' },
  tab: { height: 48, minWidth: 52, paddingHorizontal: 15, borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  tabIcon: { color: C.sub, fontSize: 20 },
  tabText: { color: C.sub, fontSize: 11, marginTop: 2, fontWeight: '600' },
  bigPct: { color: C.text, fontSize: 72, fontWeight: '900', letterSpacing: -3 },
  timeBig: { color: C.text, fontSize: 22, fontWeight: '700', marginTop: 2 },
  barBg: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden', marginTop: 6 },
  barFg: { height: 8, borderRadius: 4 },
  detailTop: { flexDirection: 'row', alignItems: 'center', padding: 14, paddingTop: 16 },
  repTile: { width: '33.33%', padding: 5 },
  repImg: { width: '100%', height: 70, borderRadius: 12 },
  repLabel: { color: C.text, fontSize: 12, textAlign: 'center', marginTop: 4 },
  calCell: { width: '14.28%', alignItems: 'center', paddingVertical: 3 },
  calDay: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  calDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.fair, marginTop: 1 },
  btn: { backgroundColor: C.text, borderRadius: 999, paddingVertical: 16, paddingHorizontal: 20, alignItems: 'center', marginTop: 16 },
  btnText: { color: '#0B0D14', fontSize: 16, fontWeight: '800' },
  smallBtn: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: C.line },
  backdrop: { flex: 1, backgroundColor: '#0009' },
  sheet: { backgroundColor: C.cardSolid, padding: 20, paddingBottom: Platform.OS === 'ios' ? 40 : 20, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  radio: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: C.line, marginTop: 8 },
  radioOn: { borderColor: C.accent, backgroundColor: 'rgba(143,183,255,0.12)' },
  radioDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: C.sub, marginRight: 10 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: C.line, marginRight: 8 },
  chipOn: { borderColor: C.accent, backgroundColor: 'rgba(143,183,255,0.15)' },
  chipText: { color: C.text, fontSize: 13 },
  input: { flex: 1, color: C.text, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 },
});
