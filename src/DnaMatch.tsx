// 旅タイプの相性：自分のタイプから見た16タイプの相性一覧（画像で共有できる）と、16×16の相性早見表
import { forwardRef, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Image as SvgImage, Rect, Text as SvgText } from 'react-native-svg';
import { ALL_CODES, dnaFamily, pick, TYPES } from './dnaTypes';
import { LEVELS, relOf } from './dnaRelations';
import { DNA_IMG, DnaPic } from './DnaChar';
import { shareImage } from './files';
import { t } from './i18n';
import { C } from './theme';

const W = 1080;
const H = 1350;
const FONT = 'Helvetica Neue, Hiragino Sans, PingFang SC, Apple SD Gothic Neo, Arial, sans-serif';
const INK = '#2B2633';
/** 相性の段階ごとの色（早見表のマス） */
export const LEVEL_COLOR: Record<number, string> = { 5: '#E0456B', 4: '#F28AA0', 3: '#F7C7B5', 2: '#DCD6CE', 1: '#A9A3B5' };
/** 文字に使う色（薄い色だと読みにくいので少し濃く） */
export const LEVEL_TEXT: Record<number, string> = { 5: '#E0456B', 4: '#E26A86', 3: '#D98A6E', 2: '#8E877F', 1: '#7C7590' };
const hearts = (n: number) => '♥'.repeat(n) + '♡'.repeat(5 - n);

/** 相手のタイプを、相性の高い順に段階ごとにまとめる（自分と同じタイプも「そっくり」に入る） */
export function matchGroups(c4: string) {
  const g: Record<number, string[]> = { 5: [], 4: [], 3: [], 2: [], 1: [] };
  for (const k of ALL_CODES) g[relOf(c4, k).hearts].push(k);
  return g;
}

/** 相性一覧の共有画像（1080×1350） */
export const DnaMatchCard = forwardRef(function DnaMatchCard({ c4, lang }: { c4: string; lang: string }, ref: any) {
  const fam = dnaFamily(c4);
  const g = matchGroups(c4);
  const best = g[5][0];
  const bf = dnaFamily(best);
  const rel = relOf(c4, best);
  const nm = (k: string) => pick(TYPES[k].name, lang);
  return (
    <Svg ref={ref} width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Defs>
        <ClipPath id={`${c4}me`}>
          <Rect x={80} y={190} width={340} height={340} rx={36} />
        </ClipPath>
        <ClipPath id={`${c4}best`}>
          <Rect x={660} y={190} width={340} height={340} rx={36} />
        </ClipPath>
        {[4, 3, 2, 1].flatMap((lv, r) =>
          g[lv].map((k, i) => (
            <ClipPath key={k} id={`${c4}m${k}`}>
              <Rect x={330 + i * 172} y={620 + r * 165} width={118} height={118} rx={16} />
            </ClipPath>
          )),
        )}
      </Defs>
      <Rect x={0} y={0} width={W} height={H} fill={fam.soft} />
      <SvgText fontFamily={FONT} x={80} y={110} fill={fam.color} fontSize={64} fontWeight="900" letterSpacing={6}>
        {c4}
      </SvgText>
      <SvgText fontFamily={FONT} x={W - 80} y={108} fill={INK} fontSize={34} fontWeight="900" textAnchor="end">
        {t('dnaMatchCardTitle')}
      </SvgText>
      <SvgText fontFamily={FONT} x={80} y={160} fill={INK} fontSize={32} fontWeight="800">
        {nm(c4)}
      </SvgText>
      <Rect x={80} y={190} width={340} height={340} rx={36} fill="#fff" />
      <SvgImage href={DNA_IMG[c4]} x={80} y={190} width={340} height={340} clipPath={`url(#${c4}me)`} preserveAspectRatio="xMidYMid slice" />
      <Rect x={660} y={190} width={340} height={340} rx={36} fill={bf.soft} />
      <SvgImage href={DNA_IMG[best]} x={660} y={190} width={340} height={340} clipPath={`url(#${c4}best)`} preserveAspectRatio="xMidYMid slice" />
      <SvgText fontFamily={FONT} x={W / 2} y={330} fill={LEVEL_COLOR[5]} fontSize={72} fontWeight="900" textAnchor="middle">
        ♥
      </SvgText>
      <SvgText fontFamily={FONT} x={W / 2} y={386} fill={LEVEL_COLOR[5]} fontSize={26} fontWeight="900" textAnchor="middle">
        {pick(LEVELS[5], lang)}
      </SvgText>
      <SvgText fontFamily={FONT} x={W / 2} y={424} fill={INK} fontSize={26} fontWeight="800" textAnchor="middle">
        {pick(rel.name, lang)}
      </SvgText>
      <SvgText fontFamily={FONT} x={830} y={572} fill={bf.color} fontSize={30} fontWeight="900" textAnchor="middle">
        {`${best}  ${nm(best)}`}
      </SvgText>
      {[4, 3, 2, 1].map((lv, r) => {
        const Y = 620 + r * 165;
        return (
          <G key={lv}>
            <SvgText fontFamily={FONT} x={80} y={Y + 50} fill={LEVEL_TEXT[lv]} fontSize={26} fontWeight="900">
              {hearts(lv)}
            </SvgText>
            <SvgText fontFamily={FONT} x={80} y={Y + 90} fill={INK} fontSize={28} fontWeight="900">
              {pick(LEVELS[lv], lang)}
            </SvgText>
            {g[lv].map((k, i) => {
              const X = 330 + i * 172;
              return (
                <G key={k}>
                  <Rect x={X} y={Y} width={118} height={118} rx={16} fill={dnaFamily(k).soft} />
                  <SvgImage href={DNA_IMG[k]} x={X} y={Y} width={118} height={118} clipPath={`url(#${c4}m${k})`} preserveAspectRatio="xMidYMid slice" />
                  <SvgText fontFamily={FONT} x={X + 59} y={Y + 146} fill={dnaFamily(k).color} fontSize={24} fontWeight="900" textAnchor="middle">
                    {k === c4 ? `${k}★` : k}
                  </SvgText>
                </G>
              );
            })}
          </G>
        );
      })}
      <SvgText fontFamily={FONT} x={80} y={1318} fill={INK} fontSize={26} fontWeight="900">
        Tripfold
      </SvgText>
      <SvgText fontFamily={FONT} x={W - 80} y={1318} fill={INK} opacity={0.55} fontSize={20} fontWeight="700" textAnchor="end">
        tripfold.net/dna
      </SvgText>
    </Svg>
  );
});

/** 旅DNA画面の「旅の相性」の部分 */
export function MatchSection({ c4, lang, boxW }: { c4: string; lang: string; boxW: number }) {
  const g = matchGroups(c4);
  const [sel, setSel] = useState<string | null>(g[5][0]);
  const [chart, setChart] = useState(false);
  const [cell, setCell] = useState<[string, string] | null>(null);
  const [busy, setBusy] = useState(false);
  const ref = useRef<any>(null);
  const scale = boxW / W;
  const save = () => {
    if (!ref.current?.toDataURL) return;
    setBusy(true);
    ref.current.toDataURL(
      async (b64: string) => {
        try {
          await shareImage('tripfold-travel-match', b64);
        } catch {}
        setBusy(false);
      },
      { width: W, height: H },
    );
  };
  const fam = dnaFamily(c4);
  const one = sel ? relOf(c4, sel) : null;
  const cw = Math.floor((boxW - 44) / 16);
  return (
    <View style={{ marginTop: 26 }}>
      <Text style={{ color: C.ink, fontWeight: '900', fontSize: 18 }}>{t('dnaMatchSec')}</Text>
      <Text style={{ color: C.sub, fontSize: 12.5, marginTop: 3 }}>{t('dnaMatchSub')}</Text>

      {/* 段階ごとの一覧。押すとその関係の説明 */}
      {[5, 4, 3, 2, 1].map((lv) => (
        <View key={lv} style={{ marginTop: 12 }}>
          <Text style={{ color: LEVEL_TEXT[lv], fontWeight: '900', fontSize: 13 }}>
            {hearts(lv)}  {pick(LEVELS[lv], lang)}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
            {g[lv].map((k) => (
              <Pressable key={k} onPress={() => setSel(k)} style={{ width: (boxW - 24) / 4, alignItems: 'center', opacity: sel && sel !== k ? 0.75 : 1 }}>
                <DnaPic code={k} size={(boxW - 24) / 4} style={{ borderWidth: sel === k ? 3 : 0, borderColor: fam.color }} />
                <Text style={{ color: dnaFamily(k).color, fontWeight: '900', fontSize: 12, marginTop: 3 }}>{k === c4 ? `${k}★` : k}</Text>
                <Text numberOfLines={1} style={{ color: C.ink, fontSize: 11, fontWeight: '700' }}>
                  {pick(relOf(c4, k).name, lang)}
                </Text>
              </Pressable>
            ))}
          </View>
          {one && sel && g[lv].includes(sel) && (
            <View style={{ marginTop: 8, backgroundColor: C.card, borderRadius: 14, padding: 12 }}>
              <Text style={{ color: C.ink, fontWeight: '900', fontSize: 14 }}>
                {sel} {pick(TYPES[sel].name, lang)} — {pick(one.name, lang)}
              </Text>
              <Text style={{ color: C.ink, fontSize: 13, lineHeight: 19, marginTop: 4 }}>{pick(one.tip, lang)}</Text>
            </View>
          )}
        </View>
      ))}

      {/* 共有画像 */}
      <View style={{ marginTop: 16, width: boxW, height: H * scale, overflow: 'hidden', borderRadius: 22 }}>
        <View style={{ width: W, height: H, transform: [{ translateX: -(W - W * scale) / 2 }, { translateY: -(H - H * scale) / 2 }, { scale }] }}>
          <DnaMatchCard ref={ref} c4={c4} lang={lang} />
        </View>
      </View>
      <Pressable onPress={save} disabled={busy} style={{ marginTop: 10, backgroundColor: fam.color, borderRadius: 16, paddingVertical: 14, alignItems: 'center', opacity: busy ? 0.5 : 1 }}>
        <Text style={{ color: '#fff', fontWeight: '900', fontSize: 15 }}>{busy ? t('cardSaving') : t('dnaMatchShare')}</Text>
      </Pressable>

      {/* 16×16 の相性早見表 */}
      <Pressable onPress={() => setChart(!chart)} style={{ marginTop: 20, flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: C.ink, fontWeight: '800', fontSize: 16 }}>{t('dnaChart')}</Text>
        <Text style={{ color: C.sub, fontSize: 16 }}>{chart ? '−' : '＋'}</Text>
      </Pressable>
      {chart && (
        <View style={{ marginTop: 10 }}>
          <View style={{ flexDirection: 'row', marginLeft: 44 }}>
            {ALL_CODES.map((k) => (
              <Text key={k} style={{ width: cw, fontSize: 7.5, fontWeight: '900', color: dnaFamily(k).color, textAlign: 'center' }}>
                {k.split('').join('\n')}
              </Text>
            ))}
          </View>
          {ALL_CODES.map((a) => (
            <View key={a} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 1 }}>
              <Text style={{ width: 44, fontSize: 10, fontWeight: '900', color: dnaFamily(a).color }}>{a === c4 ? `${a}★` : a}</Text>
              {ALL_CODES.map((b) => {
                const lv = relOf(a, b).hearts;
                const on = cell && cell[0] === a && cell[1] === b;
                return (
                  <Pressable key={b} onPress={() => setCell([a, b])} style={{ width: cw, height: cw, padding: 1 }}>
                    <View style={{ flex: 1, borderRadius: 3, backgroundColor: LEVEL_COLOR[lv], borderWidth: on ? 2 : a === c4 || b === c4 ? 0.5 : 0, borderColor: on ? C.ink : fam.color }} />
                  </Pressable>
                );
              })}
            </View>
          ))}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
            {[5, 4, 3, 2, 1].map((lv) => (
              <View key={lv} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: LEVEL_COLOR[lv] }} />
                <Text style={{ color: C.ink, fontSize: 11.5, fontWeight: '700' }}>{pick(LEVELS[lv], lang)}</Text>
              </View>
            ))}
          </View>
          {cell ? (
            <View style={{ marginTop: 10, backgroundColor: C.card, borderRadius: 14, padding: 12 }}>
              <Text style={{ color: LEVEL_TEXT[relOf(cell[0], cell[1]).hearts], fontWeight: '900', fontSize: 13 }}>{hearts(relOf(cell[0], cell[1]).hearts)}</Text>
              <Text style={{ color: C.ink, fontWeight: '900', fontSize: 14, marginTop: 2 }}>
                {cell[0]} × {cell[1]} — {pick(relOf(cell[0], cell[1]).name, lang)}
              </Text>
              <Text style={{ color: C.ink, fontSize: 13, lineHeight: 19, marginTop: 4 }}>{pick(relOf(cell[0], cell[1]).tip, lang)}</Text>
            </View>
          ) : (
            <Text style={{ color: C.sub, fontSize: 12, marginTop: 8 }}>{t('dnaChartTap')}</Text>
          )}
        </View>
      )}
    </View>
  );
}
