// 空にかざすと星座の線と名前が出る画面（カメラ＋iPhone の傾き・方角）
// 向きは CoreMotion の姿勢（北が基準）から計算し、端末を平らにしたときにコンパスの値で補正する
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { DeviceMotion } from 'expo-sensors';
import * as Location from 'expo-location';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import * as A from 'astronomy-engine';
import { CONS, STARS } from './skydata';
import { GROUPS, groupStars } from './stars';
import { lang, compassL } from './i18n';
import { x } from './extra';
import { y } from './more';

const D2R = Math.PI / 180;
type V = [number, number, number];
const norm360 = (d: number) => ((d % 360) + 360) % 360;
// 方位（北0°・東90°）と高さ → 基準の向き（X=北・Y=西・Z=上）
const vecOf = (az: number, alt: number): V => [Math.cos(alt * D2R) * Math.cos(az * D2R), -Math.cos(alt * D2R) * Math.sin(az * D2R), Math.sin(alt * D2R)];
// 端末→基準の回転（Z・X・Y の順。yaw・pitch・roll はラジアン）
function rot(yaw: number, pitch: number, roll: number) {
  const cz = Math.cos(yaw), sz = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cy = Math.cos(roll), sy = Math.sin(roll);
  // Rz·Rx·Ry
  return [
    [cz * cy - sz * sx * sy, -sz * cx, cz * sy + sz * sx * cy],
    [sz * cy + cz * sx * sy, cz * cx, sz * sy - cz * sx * cy],
    [-cx * sy, sx, cx * cy],
  ];
}
const conName = (n: Record<string, string>) => (lang === 'zh-Hans' || lang === 'zh-Hant' ? n.zh : lang === 'pt' ? n.es || n.en : n[lang]) || n.en || n.la;

export function SkyView({ open, lat, lon, target, onClose }: { open: boolean; lat: number; lon: number; target?: string | null; onClose: () => void }) {
  const [perm, ask] = useCameraPermissions();
  const { width: W, height: H } = Dimensions.get('window');
  const f = H / 2 / Math.tan(30 * D2R); // 縦の画角 約60°
  const [ori, setOri] = useState<{ R: number[][]; alt: number } | null>(null);
  const decl = useRef(0); // 偏角（真北−磁北）
  const yawFix = useRef<number | null>(null); // コンパスとのずれ（平らなときに測る）
  const smooth = useRef<V | null>(null);
  const [tick, setTick] = useState(0);

  // 空の天体の位置（1分ごとに計算し直す）
  useEffect(() => { if (!open) return; const i = setInterval(() => setTick((v) => v + 1), 60e3); return () => clearInterval(i); }, [open]);
  const sky = useMemo(() => {
    const now = new Date(), obs = new A.Observer(lat, lon, 0);
    const h = (ra: number, dec: number) => { const r = A.Horizon(now, obs, ra / 15, dec, 'normal'); return [r.azimuth, r.altitude] as [number, number]; };
    const stars = STARS.map(([ra, dec, m]) => ({ p: h(ra, dec), m }));
    const cons = CONS.map((c) => ({ id: c.id, rank: c.rank, name: conName(c.n), c: h(c.c[0], c.c[1]), l: c.l.map((seg) => seg.map(([ra, dec]) => h(ra, dec))) }));
    const bodies = ([['moon', A.Body.Moon], ['venus', A.Body.Venus], ['mars', A.Body.Mars], ['jupiter', A.Body.Jupiter], ['saturn', A.Body.Saturn]] as [string, A.Body][]).map(([k, b]) => {
      const e = A.Equator(b, now, obs, true, true);
      const r = A.Horizon(now, obs, e.ra, e.dec, 'normal');
      return { k, p: [r.azimuth, r.altitude] as [number, number] };
    });
    // 探している星座の目印（大三角など）は、その星の平均の位置
    let tgt: [number, number] | null = null;
    if (target && GROUPS[target]) {
      let sx = 0, sy = 0, sa = 0;
      const ps = groupStars(target).map(([ra, dec]) => h(ra * 15, dec));
      for (const [az, al] of ps) { sx += Math.sin(az * D2R); sy += Math.cos(az * D2R); sa += al; }
      tgt = [norm360(Math.atan2(sx, sy) / D2R), sa / ps.length];
    }
    const planet = bodies.find((b) => b.k === target);
    if (planet) tgt = planet.p;
    return { stars, cons, bodies, tgt };
  }, [open, lat, lon, tick, target]);

  useEffect(() => {
    if (!open) return;
    let hsub: Location.LocationSubscription | null = null;
    const lastR = { current: null as { R: number[][]; alt: number } | null };
    Location.watchHeadingAsync((v) => {
      if (v.trueHeading >= 0 && v.magHeading >= 0) decl.current = norm360(v.trueHeading - v.magHeading + 180) - 180;
      // 平らに近い（カメラが真下・真上）ときは、iPhone の上の向き＝コンパスの値。姿勢のずれを測る
      const o = lastR.current;
      if (o && Math.abs(o.alt) > 65 && v.magHeading >= 0) {
        const top = [o.R[0][1], o.R[1][1]]; // 端末の上（y）の向き
        const topAz = norm360(Math.atan2(-top[1], top[0]) / D2R);
        const diff = norm360(v.magHeading - topAz + 180) - 180;
        yawFix.current = yawFix.current == null ? diff : yawFix.current + 0.1 * (norm360(diff - yawFix.current + 180) - 180);
      }
    }).then((s) => (hsub = s)).catch(() => {});
    DeviceMotion.setUpdateInterval(60);
    const sub = DeviceMotion.addListener((m) => {
      const r = m.rotation, g = m.accelerationIncludingGravity;
      if (!r || !g) return;
      const R = rot(r.alpha, r.beta, r.gamma);
      const gl = Math.hypot(g.x, g.y, g.z) || 1;
      const alt = Math.asin(Math.max(-1, Math.min(1, g.z / gl))) / D2R; // カメラ（裏側）の高さ
      lastR.current = { R, alt };
      // カメラの向き（端末の −z）を基準の向きへ
      let cam: V = [-R[0][2], -R[1][2], -R[2][2]];
      // 姿勢の高さと重力の高さが合わないとき（向きの定義が違う端末）は、重力の高さを使って作り直す
      const altR = Math.asin(Math.max(-1, Math.min(1, cam[2]))) / D2R;
      let az = norm360(Math.atan2(-cam[1], cam[0]) / D2R);
      if (Math.abs(altR - alt) > 25) az = norm360(az + 180);
      az = norm360(az + (yawFix.current ?? 0) + decl.current);
      const v = vecOf(az, alt);
      const s = smooth.current;
      const k = 0.25;
      smooth.current = s ? [s[0] + k * (v[0] - s[0]), s[1] + k * (v[1] - s[1]), s[2] + k * (v[2] - s[2])] : v;
      const c = smooth.current!;
      const cl = Math.hypot(c[0], c[1], c[2]);
      const az2 = norm360(Math.atan2(-c[1] / cl, c[0] / cl) / D2R), alt2 = Math.asin(c[2] / cl) / D2R;
      // 画面の回転（左右の傾き）：重力の x・y から
      const tilt = Math.atan2(g.x, -g.y);
      setOri({ R: [[az2, alt2, tilt]], alt: alt2 });
    });
    return () => { sub.remove(); hsub?.remove(); };
  }, [open]);

  // 方位・高さ → 画面の座標（カメラの向き az0/alt0 と傾き tilt）
  const proj = (p: [number, number]) => {
    if (!ori) return null;
    const [az0, alt0, tilt] = ori.R[0];
    // カメラの座標系：前（f）・右（r）・上（u）
    const fw = vecOf(az0, alt0);
    // 真上・真下を向いているときは、水平の向きを「上」の代わりにする
    const upW: V = Math.abs(fw[2]) > 0.98 ? vecOf(az0, 0) : [0, 0, 1];
    let rt: V = [fw[1] * upW[2] - fw[2] * upW[1], fw[2] * upW[0] - fw[0] * upW[2], fw[0] * upW[1] - fw[1] * upW[0]];
    const rl = Math.hypot(...rt) || 1; rt = [rt[0] / rl, rt[1] / rl, rt[2] / rl];
    // 前×上＝右（X北・Y西・Z上 では、北を向いたとき右は東＝−Y）
    const up: V = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
    const v = vecOf(p[0], p[1]);
    const z = v[0] * fw[0] + v[1] * fw[1] + v[2] * fw[2];
    if (z < 0.15) return null;
    const sx = ((v[0] * rt[0] + v[1] * rt[1] + v[2] * rt[2]) / z) * f;
    const sy = ((v[0] * up[0] + v[1] * up[1] + v[2] * up[2]) / z) * f;
    // 傾きの分だけ回す
    const c = Math.cos(-tilt), s = Math.sin(-tilt);
    const X = sx * c - sy * s, Y = sx * s + sy * c;
    return [W / 2 + X, H / 2 - Y] as [number, number];
  };
  const inView = (q: [number, number] | null) => q && q[0] > -80 && q[0] < W + 80 && q[1] > -80 && q[1] < H + 80;
  // 地平線より下（地面の向こう側）にある天体は描かない。空の中にあるものだけを出す
  const up = (p: [number, number]) => p[1] >= 0;
  const lookingDown = !!ori && ori.R[0][1] < -8; // カメラが地面を向いている

  if (!open) return null;
  const needCam = !perm?.granted;
  const tgtScreen = sky.tgt ? proj(sky.tgt) : null;
  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        {!needCam && <CameraView style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} facing="back" />}
        <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: 'rgba(3,6,20,0.45)' }} />
        <Svg width={W} height={H} style={{ position: 'absolute' }}>
          {sky.cons.map((c) => c.l.map((seg, i) => seg.slice(1).map((p, j) => {
            if (!up(seg[j]) || !up(p)) return null;
            const a = proj(seg[j]), b = proj(p);
            if (!a || !b || (!inView(a) && !inView(b))) return null;
            return <Line key={`${c.id}${i}-${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(140,190,255,0.55)" strokeWidth={1.2} />;
          })))}
          {sky.stars.map((s, i) => {
            const q = proj(s.p);
            if (!up(s.p) || !inView(q)) return null;
            return <Circle key={'s' + i} cx={q![0]} cy={q![1]} r={Math.max(0.8, 3.6 - s.m * 0.7)} fill="#fff" opacity={0.85} />;
          })}
          {sky.cons.filter((c) => c.rank <= 2 && up(c.c)).map((c) => {
            const q = proj(c.c);
            if (!inView(q)) return null;
            return <SvgText key={'n' + c.id} x={q![0]} y={q![1]} fill="rgba(170,210,255,0.9)" fontSize={13} fontWeight="600" textAnchor="middle">{c.name}</SvgText>;
          })}
          {sky.bodies.filter((b) => up(b.p)).map((b) => {
            const q = proj(b.p);
            if (!inView(q)) return null;
            const label = b.k === 'moon' ? '🌙' : x().sky[b.k];
            return [<Circle key={b.k + 'c'} cx={q![0]} cy={q![1]} r={b.k === 'moon' ? 10 : 5} fill="#FFD27A" />, <SvgText key={b.k + 't'} x={q![0] + 10} y={q![1] - 8} fill="#FFD27A" fontSize={13} fontWeight="700">{label}</SvgText>];
          })}
          {tgtScreen && sky.tgt && up(sky.tgt) && <Circle cx={tgtScreen[0]} cy={tgtScreen[1]} r={34} stroke="#7CF0A0" strokeWidth={3} fill="none" />}
          {/* 地平線 */}
          {(() => {
            const pts = Array.from({ length: 37 }).map((_, i) => proj([i * 10, 0]));
            return pts.slice(1).map((p, i) => (p && pts[i] ? <Line key={'h' + i} x1={pts[i]![0]} y1={pts[i]![1]} x2={p[0]} y2={p[1]} stroke="rgba(255,140,120,0.6)" strokeWidth={1.5} /> : null));
          })()}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => {
            const q = proj([d, 3]);
            return inView(q) ? <SvgText key={'d' + d} x={q![0]} y={q![1]} fill="rgba(255,170,150,0.95)" fontSize={15} fontWeight="700" textAnchor="middle">{compassL(d)}</SvgText> : null;
          })}
        </Svg>
        <SafeAreaView style={{ flex: 1 }} pointerEvents="box-none">
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingTop: 6 }}>
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700', flex: 1 }}>{y().skyview}</Text>
            <Pressable onPress={onClose} hitSlop={14}><Text style={{ color: '#fff', fontSize: 16 }}>{y().close}</Text></Pressable>
          </View>
          {ori && <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, paddingHorizontal: 18, marginTop: 4 }}>{compassL(ori.R[0][0])} {Math.round(ori.R[0][0])}° · {Math.round(ori.R[0][1])}°</Text>}
          <View style={{ flex: 1 }} />
          {needCam ? (
            <View style={{ margin: 18, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 18, padding: 16 }}>
              <Text style={{ color: '#fff', fontSize: 14, lineHeight: 20 }}>{y().camNeed}</Text>
              <Pressable onPress={ask} style={{ marginTop: 12, alignSelf: 'flex-start', backgroundColor: '#FFD27A', borderRadius: 20, paddingVertical: 10, paddingHorizontal: 20 }}><Text style={{ color: '#111', fontWeight: '700' }}>{y().camAllow}</Text></Pressable>
            </View>
          ) : (
            <View style={{ margin: 18, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 14 }}>
              <Text style={{ color: lookingDown ? '#FFD27A' : 'rgba(255,255,255,0.85)', fontSize: lookingDown ? 15 : 13, fontWeight: lookingDown ? '700' : '400', textAlign: 'center' }}>{lookingDown ? y().ground : sky.tgt && sky.tgt[1] < 0 ? y().below : y().skyviewHint}{lookingDown ? '' : '\n' + x().calib}</Text>
            </View>
          )}
        </SafeAreaView>
      </View>
    </Modal>
  );
}
