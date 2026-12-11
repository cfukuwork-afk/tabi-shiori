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
  const [ori, setOri] = useState<{ fw: V; up: V; rt: V; az: number; alt: number } | null>(null);
  const decl = useRef(0); // 偏角（真北−磁北）
  const yawFix = useRef<number | null>(null); // コンパスとのずれ（平らなときに測る）
  const smooth = useRef<{ fw: V; up: V } | null>(null);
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
      const cam: V = [-R[0][2], -R[1][2], -R[2][2]];
      const altR = Math.asin(Math.max(-1, Math.min(1, cam[2]))) / D2R;
      // 姿勢の高さと重力の高さが大きく食い違うとき（向きの定義が違う端末）は、方角を反対にする
      const flip = Math.abs(altR - alt) > 25;
      // 方角の補正（コンパスとのずれ・磁北→真北）。方位は時計回りなので Z 軸まわりに −d 回す
      const d = ((flip ? 180 : 0) + (yawFix.current ?? 0) + decl.current) * D2R;
      const cd = Math.cos(-d), sd = Math.sin(-d);
      const turn = (v: V): V => [v[0] * cd - v[1] * sd, v[0] * sd + v[1] * cd, v[2]];
      // 画面の前・上を、端末の姿勢からそのまま求める（真上や真下、横持ちでもずれない）
      let fw = turn(cam);
      let upv = turn([R[0][1], R[1][1], R[2][1]]);
      if (flip) {
        // 姿勢が当てにならないときは、高さと画面の上下を重力から作り直す
        const h = Math.hypot(fw[0], fw[1]) || 1;
        const ca = Math.cos(alt * D2R), sa = Math.sin(alt * D2R);
        fw = [(fw[0] / h) * ca, (fw[1] / h) * ca, sa];
        upv = [0, 0, 1]; // 画面の上は空の上（傾きは使わない）
      }
      const s = smooth.current;
      const k = 0.25;
      const mix = (a: V, b: V): V => [a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1]), a[2] + k * (b[2] - a[2])];
      smooth.current = s ? { fw: mix(s.fw, fw), up: mix(s.up, upv) } : { fw, up: upv };
      const nrm = (v: V): V => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
      const f0 = nrm(smooth.current!.fw);
      const u1 = smooth.current!.up;
      const dot = u1[0] * f0[0] + u1[1] * f0[1] + u1[2] * f0[2];
      const u0 = nrm([u1[0] - dot * f0[0], u1[1] - dot * f0[1], u1[2] - dot * f0[2]]);
      // 前×上＝右
      const r0: V = [f0[1] * u0[2] - f0[2] * u0[1], f0[2] * u0[0] - f0[0] * u0[2], f0[0] * u0[1] - f0[1] * u0[0]];
      const az2 = norm360(Math.atan2(-f0[1], f0[0]) / D2R), alt2 = Math.asin(Math.max(-1, Math.min(1, f0[2]))) / D2R;
      setOri({ fw: f0, up: u0, rt: r0, az: az2, alt: alt2 });
    });
    return () => { sub.remove(); hsub?.remove(); };
  }, [open]);

  // 方位・高さ → 画面の座標（カメラの前・上・右の向きで写す）
  const proj = (p: [number, number]) => {
    if (!ori) return null;
    const { fw, up, rt } = ori;
    const v = vecOf(p[0], p[1]);
    const z = v[0] * fw[0] + v[1] * fw[1] + v[2] * fw[2];
    if (z < 0.15) return null;
    const X = ((v[0] * rt[0] + v[1] * rt[1] + v[2] * rt[2]) / z) * f;
    const Y = ((v[0] * up[0] + v[1] * up[1] + v[2] * up[2]) / z) * f;
    return [W / 2 + X, H / 2 - Y] as [number, number];
  };
  const inView = (q: [number, number] | null) => q && q[0] > -80 && q[0] < W + 80 && q[1] > -80 && q[1] < H + 80;
  // 地平線より下（地面の向こう側）にある天体は描かない。空の中にあるものだけを出す
  const up = (p: [number, number]) => p[1] >= 0;
  const lookingDown = !!ori && ori.alt < -8; // カメラが地面を向いている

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
          {ori && <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, paddingHorizontal: 18, marginTop: 4 }}>{compassL(ori.az)} {Math.round(ori.az)}° · {Math.round(ori.alt)}°</Text>}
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
