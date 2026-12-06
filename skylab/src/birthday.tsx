// あの日の夜空：日付と場所から、その夜に見えた星座・惑星・月
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Share, Text, TextInput, View } from 'react-native';
import * as A from 'astronomy-engine';
import { tonight } from './stars';
import { x } from './extra';
import { y } from './more';
import { compassL, t } from './i18n';

type Place = { lat: number; lon: number; name?: string };
const pad = (n: number) => String(n).padStart(2, '0');

export function BirthdaySky({ open, here, onClose, fetchJson, C }: { open: boolean; here: Place | null; onClose: () => void; fetchJson: (p: string) => Promise<any>; C: any }) {
  const [ys, setYs] = useState(''); const [ms, setMs] = useState(''); const [ds, setDs] = useState('');
  const [place, setPlace] = useState<Place | null>(null);
  const [q, setQ] = useState(''); const [res, setRes] = useState<any[] | null>(null);
  const [shown, setShown] = useState<{ date: Date; place: Place } | null>(null);
  const p = place || here;
  const valid = /^\d{4}$/.test(ys) && +ms >= 1 && +ms <= 12 && +ds >= 1 && +ds <= 31 && +ys >= 1900 && +ys <= 2100;
  const go = () => {
    if (!valid || !p) return;
    // その場所の夕方（太陽の時刻でおおよそ17時）から次の朝まで
    const utc = Date.UTC(+ys, +ms - 1, +ds, 17) - (p.lon / 15) * 3600e3;
    setShown({ date: new Date(utc), place: p });
  };
  const list = useMemo(() => (shown ? tonight(shown.place.lat, shown.place.lon, shown.date) : []), [shown]);
  const moon = useMemo(() => (shown ? Math.round(A.Illumination(A.Body.Moon, new Date(shown.date.getTime() + 5 * 3600e3)).phase_fraction * 100) : 0), [shown]);
  const search = async () => { try { const j = await fetchJson(`/api/geo?q=${encodeURIComponent(q)}`); setRes(j.results || []); } catch { setRes([]); } };
  const dateLabel = valid ? `${ys}-${pad(+ms)}-${pad(+ds)}` : '';
  const placeName = shown?.place.name || '';
  const share = () => Share.share({ message: y().bdShare(dateLabel, placeName, list.slice(0, 5).map((o) => x().sky[o.key]).join('・') || y().bdNone) }).catch(() => {});
  const box = { borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', borderRadius: 12, color: '#fff', paddingHorizontal: 12, paddingVertical: 10, fontSize: 17, textAlign: 'center' as const };
  return (
    <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 26, fontWeight: '800', flex: 1 }}>{y().birthday}</Text>
            <Pressable onPress={onClose} hitSlop={12}><Text style={{ color: C.sub, fontSize: 16 }}>{y().close}</Text></Pressable>
          </View>
          <Text style={{ color: C.sub, fontSize: 14, marginTop: 6 }}>{y().bdTitle}</Text>
          <Text style={{ color: C.sub, fontSize: 13, marginTop: 18 }}>{y().bdDate}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
            <TextInput value={ys} onChangeText={(v) => setYs(v.replace(/\D/g, '').slice(0, 4))} placeholder="YYYY" placeholderTextColor={C.sub} keyboardType="number-pad" style={[box, { flex: 2 }]} />
            <TextInput value={ms} onChangeText={(v) => setMs(v.replace(/\D/g, '').slice(0, 2))} placeholder="MM" placeholderTextColor={C.sub} keyboardType="number-pad" style={[box, { flex: 1 }]} />
            <TextInput value={ds} onChangeText={(v) => setDs(v.replace(/\D/g, '').slice(0, 2))} placeholder="DD" placeholderTextColor={C.sub} keyboardType="number-pad" style={[box, { flex: 1 }]} />
          </View>
          <Text style={{ color: C.sub, fontSize: 13, marginTop: 18 }}>{y().bdPlace}</Text>
          <Text style={{ color: '#fff', fontSize: 16, marginTop: 6 }}>{p?.name || (place ? '' : y().bdHere)}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <TextInput value={q} onChangeText={setQ} onSubmitEditing={search} placeholder={t.searchCity} placeholderTextColor={C.sub} style={[box, { flex: 1, textAlign: 'left' }]} returnKeyType="search" />
            <Pressable onPress={search} style={{ justifyContent: 'center', paddingHorizontal: 14, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)' }}><Text style={{ color: '#fff' }}>{t.search}</Text></Pressable>
          </View>
          {(res || []).slice(0, 5).map((r, i) => (
            <Pressable key={i} onPress={() => { setPlace({ lat: r.lat, lon: r.lon, name: [r.name, r.country].filter((v: string, j: number, a: string[]) => v && a.indexOf(v) === j).join(', ') }); setRes(null); setQ(''); }} style={{ paddingVertical: 10 }}>
              <Text style={{ color: '#fff' }}>{r.name}<Text style={{ color: C.sub }}>  {r.country}</Text></Text>
            </Pressable>
          ))}
          <Pressable onPress={go} disabled={!valid || !p} style={{ marginTop: 20, backgroundColor: valid && p ? C.accent : 'rgba(255,255,255,0.15)', paddingVertical: 14, borderRadius: 26, alignItems: 'center' }}>
            <Text style={{ color: valid && p ? C.bg : C.sub, fontSize: 17, fontWeight: '700' }}>{y().bdShow}</Text>
          </Pressable>
          {shown && (
            <View style={{ marginTop: 22, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, padding: 16 }}>
              <Text style={{ color: '#FFD27A', fontSize: 20, fontWeight: '800' }}>{dateLabel}{placeName ? `  ${placeName}` : ''}</Text>
              <Text style={{ color: C.sub, fontSize: 14, marginTop: 4 }}>🌙 {y().bdMoon(moon)}</Text>
              {!list.length && <Text style={{ color: C.sub, marginTop: 12 }}>{y().bdNone}</Text>}
              {list.map((o) => (
                <View key={o.key} style={{ flexDirection: 'row', marginTop: 12 }}>
                  <Text style={{ width: 24, color: o.planet ? '#FFD27A' : '#fff' }}>{o.planet ? '●' : '✦'}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: '#fff', fontSize: 16 }}>{x().sky[o.key]}</Text>
                    <Text style={{ color: C.sub, fontSize: 13 }}>{t.dirSky(compassL(o.az))} · {o.alt}°</Text>
                  </View>
                </View>
              ))}
              <Pressable onPress={share} style={{ marginTop: 18, alignSelf: 'center', backgroundColor: '#FFD27A', paddingVertical: 12, paddingHorizontal: 34, borderRadius: 24 }}>
                <Text style={{ color: '#111', fontWeight: '700', fontSize: 16 }}>{y().share}</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}
