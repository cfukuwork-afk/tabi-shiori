// 近くで「見えた！」報告（2時間以内）。人数・おおよその距離・何分前だけ（細かい場所は出さない）
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { y } from './more';
import { x } from './extra';
import { t } from './i18n';

type N = { key: string; kind: string | null; n: number; km: number; mins: number };

export function NearbyCard({ lat, lon, user, fetchJson, style, textStyle, smallStyle, accent }: { lat: number; lon: number; user: string; fetchJson: (path: string) => Promise<any>; style: any; textStyle: any; smallStyle: any; accent: string }) {
  const [items, setItems] = useState<N[] | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => fetchJson(`/api/nearby?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}&user=${encodeURIComponent(user)}`).then((j) => alive && setItems(j.items || [])).catch(() => {});
    load();
    const i = setInterval(load, 5 * 60e3); // 5分ごとに更新
    return () => { alive = false; clearInterval(i); };
  }, [lat, lon, user]);
  if (!items || !items.length) return null; // 報告がないときは出さない（空のカードで画面を埋めない）
  return (
    <View style={style}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#7CF0A0', marginRight: 8 }} />
        <Text style={[textStyle, { fontWeight: '700' }]}>{y().nearby}</Text>
      </View>
      {items.map((it, i) => {
        const what = it.key === 'other' && it.kind ? x().kinds[it.kind] : t.names[it.key] || it.key;
        return (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 6 }}>
            <Text style={[textStyle, { flex: 1 }]}>{y().nearbyLine(it.n, what, it.km)}</Text>
            <Text style={[smallStyle, { color: accent, marginLeft: 8 }]}>{y().mins(it.mins)}</Text>
          </View>
        );
      })}
      <Text style={[smallStyle, { marginTop: 8 }]}>{y().nearbyNote}</Text>
    </View>
  );
}
