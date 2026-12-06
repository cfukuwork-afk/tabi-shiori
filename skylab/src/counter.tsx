// 流れ星カウンター：見えるたびに画面をタップ。暗いまま（夜の目を守る）で、終わったら結果とシェア
import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, Share, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { y } from './more';

const RED = '#C8463C'; // 暗い赤（夜の目を守る）
const DIM = 'rgba(200,70,60,0.55)';

export function MeteorCounter({ open, expected, place, onClose, onDone }: { open: boolean; expected?: number; place?: string; onClose: () => void; onDone: (count: number, minutes: number, taps: number[]) => void }) {
  const [taps, setTaps] = useState<number[]>([]);
  const [start, setStart] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [done, setDone] = useState(false);
  const sent = useRef(false);
  useEffect(() => {
    if (!open) return;
    setTaps([]); setStart(Date.now()); setDone(false); sent.current = false;
    const i = setInterval(() => setNow(Date.now()), 1000);
    activateKeepAwakeAsync('meteor').catch(() => {}); // 数えている間は画面を消さない
    return () => { clearInterval(i); deactivateKeepAwake('meteor'); };
  }, [open]);
  const mins = Math.max(1, Math.round((now - start) / 60e3));
  const rate = Math.round((taps.length / Math.max(1 / 6, (now - start) / 3600e3)) || 0);
  const tap = () => { if (done) return; setTaps((a) => [...a, Date.now()]); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };
  const finish = () => {
    setDone(true);
    if (!sent.current && taps.length > 0) { sent.current = true; onDone(taps.length, mins, taps.map((x) => Math.round((x - start) / 1000))); }
  };
  const share = () => Share.share({ message: y().shareText(taps.length, mins, rate, place || '') }).catch(() => {});
  return (
    <Modal visible={open} animationType="fade" onRequestClose={onClose} presentationStyle="fullScreen">
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <SafeAreaView style={{ flex: 1 }}>
          {!done ? (
            <Pressable onPress={tap} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button" accessibilityLabel={y().tapHere}>
              <Text style={{ color: RED, fontSize: 120, fontWeight: '200', fontVariant: ['tabular-nums'] }}>{taps.length}</Text>
              <Text style={{ color: DIM, fontSize: 16, marginTop: 6 }}>{y().tapHere}</Text>
              <Text style={{ color: DIM, fontSize: 14, marginTop: 24 }}>{y().elapsed(Math.floor((now - start) / 60e3))}{taps.length ? `  ·  ${y().perHour(rate)}` : ''}</Text>
              {expected != null && <Text style={{ color: DIM, fontSize: 13, marginTop: 6 }}>{y().expected(expected)}</Text>}
              <Text style={{ color: 'rgba(200,70,60,0.35)', fontSize: 12, marginTop: 30, paddingHorizontal: 36, textAlign: 'center', lineHeight: 18 }}>{y().countHint}</Text>
            </Pressable>
          ) : (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 }}>
              <Text style={{ color: '#FFD27A', fontSize: 30, fontWeight: '700', textAlign: 'center' }}>{y().result(taps.length, mins)}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 17, marginTop: 10 }}>{y().perHour(rate)}</Text>
              {expected != null && <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, marginTop: 8, textAlign: 'center' }}>{y().vsForecast(rate, expected)}</Text>}
              {taps.length > 0 && <Text style={{ color: 'rgba(255,255,255,0.45)', fontSize: 12, marginTop: 16, textAlign: 'center' }}>{y().keepDark}</Text>}
              {taps.length > 0 && (
                <Pressable onPress={share} style={{ marginTop: 28, backgroundColor: '#FFD27A', paddingVertical: 14, paddingHorizontal: 40, borderRadius: 28 }}>
                  <Text style={{ color: '#111', fontSize: 17, fontWeight: '700' }}>{y().share}</Text>
                </Pressable>
              )}
            </View>
          )}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22, paddingBottom: 18 }}>
            {!done ? (
              <>
                <Pressable onPress={() => setTaps((a) => a.slice(0, -1))} hitSlop={12} disabled={!taps.length}><Text style={{ color: taps.length ? DIM : 'rgba(200,70,60,0.2)', fontSize: 16 }}>{y().undo}</Text></Pressable>
                <Pressable onPress={finish} hitSlop={12}><Text style={{ color: RED, fontSize: 16, fontWeight: '700' }}>{y().finish}</Text></Pressable>
              </>
            ) : (
              <>
                <View />
                <Pressable onPress={onClose} hitSlop={12}><Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 16, fontWeight: '700' }}>{y().close}</Text></Pressable>
              </>
            )}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
