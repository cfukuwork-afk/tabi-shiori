// 旅のDNAの画面：16タイプ（4文字）とキャラクター、4つの軸。画像で共有、友達と相性を見る。くわしい15の特徴も見られる
import { forwardRef, useMemo, useRef, useState } from 'react';
import { Pressable, Share, Text, TextInput, View } from 'react-native';
import Svg, { G, Rect, Text as SvgText } from 'react-native-svg';
import { Trip, RateInfo } from './data';
import { AXES, compareDna, computeDna, decodeDna } from './dna';
import { ALL_CODES, AXIS_NAMES, dnaAxes, dnaCode4, dnaFamily, FAMILIES, LETTERS, pick, TYPES } from './dnaTypes';
import { DnaChar } from './DnaChar';
import { getLang, t } from './i18n';
import { shareImage } from './files';
import { SITE } from './sync';
import { C } from './theme';

const W = 1080;
const H = 1350;
const FONT = 'Helvetica Neue, Hiragino Sans, PingFang SC, Apple SD Gothic Neo, Arial, sans-serif';
const CJK = /[぀-ヿ㐀-鿿가-힯]/;

/** 共有画像用の折り返し（日本語・中国語・韓国語は文字数、ほかは単語で） */
function wrap(s: string, max: number): string[] {
  const cjk = CJK.test(s);
  const out: string[] = [];
  if (cjk) {
    let cur = '';
    for (const ch of s) {
      cur += ch;
      if (cur.length >= max && !/[、。，！？」』）]/.test(ch)) {
        out.push(cur);
        cur = '';
      }
    }
    if (cur) out.push(cur);
    return out;
  }
  let cur = '';
  for (const w of s.split(' ')) {
    if ((cur + ' ' + w).trim().length > max * 1.9) {
      out.push(cur.trim());
      cur = w;
    } else cur += ' ' + w;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** 4つの軸のバー（左右の名前と%） */
function AxisBars({ ax, color, lang }: { ax: number[]; color: string; lang: string }) {
  return (
    <View style={{ gap: 12 }}>
      {ax.map((x, i) => {
        const left = x >= 50;
        const pct = left ? x : 100 - x;
        return (
          <View key={i}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={{ fontSize: 12.5, fontWeight: left ? '900' : '600', color: left ? color : C.sub }}>
                {LETTERS[i][0]} · {pick(AXIS_NAMES[i].l[0], lang)}
              </Text>
              <Text style={{ fontSize: 12.5, fontWeight: !left ? '900' : '600', color: !left ? color : C.sub }}>
                {pick(AXIS_NAMES[i].l[1], lang)} · {LETTERS[i][1]}
              </Text>
            </View>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: '#EDE9E3', overflow: 'hidden', flexDirection: left ? 'row' : 'row-reverse' }}>
              <View style={{ width: `${pct}%`, backgroundColor: color, borderRadius: 5 }} />
            </View>
            <Text style={{ fontSize: 11, color: C.sub, textAlign: left ? 'left' : 'right', marginTop: 2 }}>{pct}%</Text>
          </View>
        );
      })}
    </View>
  );
}

/** 共有画像（1080×1350）。画面の表示と保存の両方に使う */
export const DnaCard = forwardRef(function DnaCard({ c4, ax, lang, code }: { c4: string; ax: number[]; lang: string; code: string }, ref: any) {
  const fam = dnaFamily(c4);
  const name = pick(TYPES[c4].name, lang);
  const line = pick(TYPES[c4].line, lang);
  const lines = wrap(line, CJK.test(line) ? 15 : 15);
  const dna = { code };
  return (
    <Svg ref={ref} width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect x={0} y={0} width={W} height={H} fill={fam.soft} />
      <Rect x={0} y={0} width={W} height={18} fill={fam.color} />
      <SvgText fontFamily={FONT} x={80} y={120} fill={fam.color} fontSize={30} fontWeight="800" letterSpacing={6}>
        {t('dnaMyType').toUpperCase()}
      </SvgText>
      <SvgText fontFamily={FONT} x={80} y={250} fill={fam.color} fontSize={150} fontWeight="900" letterSpacing={10}>
        {c4}
      </SvgText>
      <SvgText fontFamily={FONT} x={80} y={345} fill="#2B2633" fontSize={name.length > 12 ? 60 : 76} fontWeight="900">
        {name}
      </SvgText>
      <Rect x={80} y={380} width={Math.max(220, pick(fam.name, lang).length * (CJK.test(pick(fam.name, lang)) ? 34 : 19) + 60)} height={56} rx={28} fill={fam.color} />
      <SvgText fontFamily={FONT} x={110} y={418} fill="#fff" fontSize={28} fontWeight="800">
        {pick(fam.name, lang)}
      </SvgText>
      <G>
        <DnaChar code={c4} x={600} y={300} size={440} />
      </G>
      {lines.slice(0, 5).map((l, i) => (
        <SvgText key={i} fontFamily={FONT} x={80} y={520 + i * 50} fill="#2B2633" fontSize={34} fontWeight="600">
          {l}
        </SvgText>
      ))}
      {ax.map((x, i) => {
        const left = x >= 50;
        const pct = left ? x : 100 - x;
        const Y = 860 + i * 92;
        const bw = W - 160;
        return (
          <G key={i}>
            <SvgText fontFamily={FONT} x={80} y={Y} fill={left ? fam.color : '#9A93A3'} fontSize={28} fontWeight={left ? '900' : '600'}>
              {`${LETTERS[i][0]}  ${pick(AXIS_NAMES[i].l[0], lang)}`}
            </SvgText>
            <SvgText fontFamily={FONT} x={W - 80} y={Y} fill={!left ? fam.color : '#9A93A3'} fontSize={28} fontWeight={!left ? '900' : '600'} textAnchor="end">
              {`${pick(AXIS_NAMES[i].l[1], lang)}  ${LETTERS[i][1]}`}
            </SvgText>
            <Rect x={80} y={Y + 16} width={bw} height={28} rx={14} fill="#FFFFFF" opacity={0.85} />
            <Rect x={left ? 80 : 80 + bw * (1 - pct / 100)} y={Y + 16} width={(bw * pct) / 100} height={28} rx={14} fill={fam.color} />
            <SvgText fontFamily={FONT} x={left ? 80 + (bw * pct) / 100 - 14 : 80 + bw * (1 - pct / 100) + 14} y={Y + 37} fill="#fff" fontSize={20} fontWeight="900" textAnchor={left ? 'end' : 'start'}>
              {`${pct}%`}
            </SvgText>
          </G>
        );
      })}
      <SvgText fontFamily={FONT} x={80} y={1290} fill="#2B2633" fontSize={36} fontWeight="900">
        Tripfold
      </SvgText>
      <SvgText fontFamily={FONT} x={W - 80} y={1290} fill="#7D7589" fontSize={24} fontWeight="700" textAnchor="end">
        {`tripfold.net/dna/${dna.code}`}
      </SvgText>
    </Svg>
  );
});

export function DnaView({ trips, rate, friendCode }: { trips: Trip[]; rate: RateInfo; friendCode?: string }) {
  const lang = getLang();
  const dna = useMemo(() => computeDna(trips, rate), [trips, rate]);
  const [code, setCode] = useState(friendCode ?? '');
  const [busy, setBusy] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const svg = useRef<any>(null);
  const [boxW, setBoxW] = useState(320);
  if (!dna) return <Text style={{ color: C.sub, fontSize: 14, lineHeight: 21 }}>{t('dnaNeedMore')}</Text>;
  const c4 = dnaCode4(dna.v);
  const ax = dnaAxes(dna.v);
  const fam = dnaFamily(c4);
  const type = TYPES[c4];
  const name = pick(type.name, lang);
  const line = pick(type.line, lang);
  const friend = decodeDna(code);
  const f4 = friend ? dnaCode4(friend.v) : null;
  const cmp = friend ? compareDna(dna.v, friend.v) : null;
  const label = (i: number) => (lang === 'ja' ? AXES[i].ja : AXES[i].en);
  const link = `${SITE}/dna/${dna.code}`;
  const scale = boxW / W;

  const saveImage = () => {
    if (!svg.current?.toDataURL) return;
    setBusy(true);
    svg.current.toDataURL(
      async (b64: string) => {
        try {
          await shareImage('tripfold-travel-type', b64);
        } catch {}
        setBusy(false);
      },
      { width: W, height: H },
    );
  };

  return (
    <View onLayout={(e) => setBoxW(e.nativeEvent.layout.width)}>
      {/* 共有画像と同じカード（画面に合わせて縮小） */}
      <View style={{ width: boxW, height: H * scale, overflow: 'hidden', borderRadius: 22 }}>
        <View style={{ width: W, height: H, transform: [{ translateX: -(W - W * scale) / 2 }, { translateY: -(H - H * scale) / 2 }, { scale }] }}>
          <DnaCard ref={svg} c4={c4} ax={ax} lang={lang} code={dna.code} />
        </View>
      </View>
      <Text style={{ color: C.sub, fontSize: 12, marginTop: 8 }}>{t('dnaFrom', { trips: dna.trips, items: dna.items })}</Text>

      <Pressable onPress={saveImage} disabled={busy} style={{ marginTop: 12, backgroundColor: fam.color, borderRadius: 16, paddingVertical: 15, alignItems: 'center', opacity: busy ? 0.5 : 1 }}>
        <Text style={{ color: '#fff', fontWeight: '900', fontSize: 16 }}>{busy ? t('cardSaving') : t('dnaShareImage')}</Text>
      </Pressable>
      <Pressable
        onPress={() => Share.share({ message: t("dnaInviteText", { type: `${c4} ${name}`, url: link }) })}
        style={{ marginTop: 10, borderWidth: 1, borderColor: C.line, borderRadius: 16, paddingVertical: 14, alignItems: 'center' }}
      >
        <Text style={{ color: C.ink, fontWeight: '800', fontSize: 15 }}>{t('dnaInvite')}</Text>
      </Pressable>

      {/* 16タイプの一覧 */}
      <Pressable onPress={() => setShowAll(!showAll)} style={{ marginTop: 22, flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: C.ink, fontWeight: '800', fontSize: 16 }}>{t('dnaAll16')}</Text>
        <Text style={{ color: C.sub, fontSize: 16 }}>{showAll ? '−' : '＋'}</Text>
      </Pressable>
      {showAll &&
        Object.entries(FAMILIES).map(([fk, F]) => (
          <View key={fk} style={{ marginTop: 12 }}>
            <Text style={{ color: F.color, fontWeight: '900', fontSize: 13, letterSpacing: 1 }}>{pick(F.name, lang)}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6, gap: 8 }}>
              {ALL_CODES.filter((k) => k.startsWith(fk)).map((k) => {
                const w = (boxW - 8) / 2;
                return (
                  <View key={k} style={{ width: w, backgroundColor: F.soft, borderRadius: 16, padding: 10, borderWidth: k === c4 ? 2.5 : 0, borderColor: F.color }}>
                    <Svg width={w - 20} height={(w - 20) * 0.75} viewBox="20 30 170 200">
                      <DnaChar code={k} />
                    </Svg>
                    <Text style={{ color: F.color, fontWeight: '900', fontSize: 13, marginTop: 4 }}>{k}{k === c4 ? `  ★ ${t('dnaYou')}` : ''}</Text>
                    <Text style={{ color: C.ink, fontWeight: '900', fontSize: 14 }}>{pick(TYPES[k].name, lang)}</Text>
                    <Text style={{ color: C.ink, fontSize: 12, lineHeight: 17, marginTop: 4, opacity: 0.8 }}>{pick(TYPES[k].line, lang)}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        ))}

      {/* 4つの軸と、くわしい15の特徴 */}
      <View style={{ marginTop: 22 }}>
        <AxisBars ax={ax} color={fam.color} lang={lang} />
      </View>
      <Pressable onPress={() => setShowDetail(!showDetail)} style={{ marginTop: 18, flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: C.ink, fontWeight: '800', fontSize: 16 }}>{t('dnaDetail')}</Text>
        <Text style={{ color: C.sub, fontSize: 16 }}>{showDetail ? '−' : '＋'}</Text>
      </Pressable>
      {showDetail && (
        <View style={{ marginTop: 10, gap: 7 }}>
          {dna.v.map((x, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ width: 84, color: C.ink, fontSize: 13, fontWeight: '700' }}>{label(i)}</Text>
              <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: C.line }}>
                <View style={{ width: `${Math.max(3, x)}%`, height: 8, borderRadius: 4, backgroundColor: fam.color }} />
              </View>
              <Text style={{ width: 28, textAlign: 'right', color: C.sub, fontSize: 12 }}>{x}</Text>
            </View>
          ))}
          <Text style={{ color: C.sub, fontSize: 12, lineHeight: 18, marginTop: 6 }}>{t('dnaMore')}</Text>
        </View>
      )}

      {/* 友達のDNAと比べる */}
      <Text style={{ color: C.ink, fontWeight: '800', fontSize: 16, marginTop: 24 }}>{t('dnaCompare')}</Text>
      <TextInput
        value={code}
        onChangeText={(x) => setCode(x.replace(/.*\/dna\//, '').trim())}
        placeholder={t('dnaCodePh')}
        placeholderTextColor={C.sub}
        autoCapitalize="none"
        style={{ marginTop: 8, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, color: C.ink, fontSize: 15 }}
      />
      {cmp && friend && f4 && (
        <View style={{ marginTop: 12, backgroundColor: C.card, borderRadius: 16, padding: 16, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <Svg width={72} height={86} viewBox="20 30 170 200">
            <DnaChar code={f4} />
          </Svg>
          <View style={{ flex: 1 }}>
            <Text style={{ color: dnaFamily(f4).color, fontWeight: '900', fontSize: 34 }}>{cmp.score}%</Text>
            <Text style={{ color: C.ink, fontWeight: '800', fontSize: 15, marginTop: 2 }}>{t("dnaMatchWith", { type: `${f4} ${pick(TYPES[f4].name, lang)}` })}</Text>
            {cmp.same.length > 0 && <Text style={{ color: C.ink, fontSize: 14, marginTop: 8 }}>{t('dnaSame', { x: cmp.same.map(label).join('・') })}</Text>}
            {cmp.apart.length > 0 && <Text style={{ color: C.ink, fontSize: 14, marginTop: 4 }}>{t('dnaApart', { x: cmp.apart.map(label).join('・') })}</Text>}
            <Text style={{ color: C.sub, fontSize: 12, marginTop: 8 }}>{cmp.score >= 80 ? t('dnaHint80') : cmp.score >= 60 ? t('dnaHint60') : t('dnaHintLow')}</Text>
          </View>
        </View>
      )}
    </View>
  );
}
