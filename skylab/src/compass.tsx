// どっちを向けばいいかを示すコンパス（iPhone の向きに合わせて矢印が回る）
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import * as Location from 'expo-location';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { x } from './extra';
import { compassL } from './i18n';

/** 端末の向き（北が0°）。使えないときは null */
export function useHeading(on = true) {
  const [h, setH] = useState<{ deg: number; acc: number } | null>(null);
  useEffect(() => {
    if (!on) return;
    let sub: Location.LocationSubscription | null = null;
    let alive = true;
    (async () => {
      try {
        const { status } = await Location.getForegroundPermissionsAsync();
        if (status !== 'granted') return;
        sub = await Location.watchHeadingAsync((v) => {
          if (!alive) return;
          const deg = v.trueHeading >= 0 ? v.trueHeading : v.magHeading;
          if (deg >= 0) setH({ deg, acc: v.accuracy });
        });
      } catch {}
    })();
    return () => { alive = false; sub?.remove(); };
  }, [on]);
  return h;
}

const norm = (d: number) => ((d % 360) + 540) % 360 - 180; // −180〜180

/** target：向く方角（北0°・東90°）。alt：高さ（星のとき） */
export function Compass({ target, alt, color = '#FFD27A', size = 220 }: { target: number; alt?: number; color?: string; size?: number }) {
  const h = useHeading(true);
  const heading = h?.deg ?? 0;
  const diff = norm(target - heading); // 正なら右へ
  const r = size / 2;
  const labels = ['N', 'E', 'S', 'W'].map((_, i) => ({ deg: i * 90, txt: compassL(i * 90) }));
  const msg = !h ? x().noSensor : Math.abs(diff) <= 10 ? x().facing : Math.abs(diff) >= 150 ? x().behind : diff > 0 ? x().turnR(Math.round(diff)) : x().turnL(Math.round(-diff));
  const on = !!h && Math.abs(diff) <= 10;
  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={size} height={size}>
        {/* 文字盤（北が端末の向きに合わせて回る） */}
        <G rotation={-heading} origin={`${r}, ${r}`}>
          <Circle cx={r} cy={r} r={r - 6} stroke="rgba(255,255,255,0.18)" strokeWidth={2} fill="rgba(255,255,255,0.03)" />
          {Array.from({ length: 36 }).map((_, i) => {
            const a = (i * 10 * Math.PI) / 180, l = i % 9 === 0 ? 14 : 7;
            return <Line key={i} x1={r + Math.sin(a) * (r - 8)} y1={r - Math.cos(a) * (r - 8)} x2={r + Math.sin(a) * (r - 8 - l)} y2={r - Math.cos(a) * (r - 8 - l)} stroke={i === 0 ? '#FF6B6B' : 'rgba(255,255,255,0.35)'} strokeWidth={i % 9 === 0 ? 2 : 1} />;
          })}
          {labels.map((l) => {
            const a = (l.deg * Math.PI) / 180;
            return <SvgText key={l.deg} x={r + Math.sin(a) * (r - 34)} y={r - Math.cos(a) * (r - 34) + 5} fill={l.deg === 0 ? '#FF6B6B' : 'rgba(255,255,255,0.75)'} fontSize={14} fontWeight="700" textAnchor="middle">{l.txt}</SvgText>;
          })}
          {/* 目標の方角の印 */}
          {(() => { const a = (target * Math.PI) / 180; return <Circle cx={r + Math.sin(a) * (r - 8)} cy={r - Math.cos(a) * (r - 8)} r={9} fill={color} />; })()}
        </G>
        {/* 真上（自分が向いている方向）と、目標への矢印 */}
        <Path d={`M ${r} 4 L ${r - 7} 16 L ${r + 7} 16 Z`} fill="rgba(255,255,255,0.9)" />
        <G rotation={diff} origin={`${r}, ${r}`}>
          <Line x1={r} y1={r} x2={r} y2={34} stroke={on ? '#7CF0A0' : color} strokeWidth={6} strokeLinecap="round" />
          <Path d={`M ${r} 22 L ${r - 13} 44 L ${r + 13} 44 Z`} fill={on ? '#7CF0A0' : color} />
        </G>
        <Circle cx={r} cy={r} r={7} fill="#fff" />
      </Svg>
      <Text style={{ color: on ? '#7CF0A0' : '#fff', fontSize: 18, fontWeight: '700', marginTop: 8, textAlign: 'center' }}>{msg}</Text>
      <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 4, textAlign: 'center' }}>{compassL(target)} {Math.round(target)}°{alt != null ? `  ·  ${x().height(Math.round(alt))}` : ''}</Text>
      {!!h && h.acc >= 0 && h.acc < 2 && <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginTop: 4, textAlign: 'center' }}>{x().calib}</Text>}
    </View>
  );
}
