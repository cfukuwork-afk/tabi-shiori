// 旅のDNA 16タイプのキャラクター（Tripfold オリジナル）。グループで帽子と服の色、タイプで持ち物が変わる
import { Circle, Ellipse, G, Line, Path, Polygon, Rect } from 'react-native-svg';
import { FAMILIES } from './dnaTypes';

const SKIN = '#F6CDAE';
const INK = '#2B2633';

function Hat({ fam, c }: { fam: string; c: string }) {
  if (fam === 'HG') return <G><Path d="M68 70 Q100 38 132 70 Z" fill={c} /><Rect x={96} y={66} width={46} height={8} rx={4} fill={c} /></G>; // キャップ
  if (fam === 'HC') return <G><Path d="M70 72 L78 50 Q100 40 122 50 L130 72 Z" fill={c} /><Rect x={60} y={68} width={80} height={8} rx={4} fill={c} /></G>; // バケットハット
  if (fam === 'DG') return <G><Path d="M70 70 Q70 40 100 40 Q130 40 130 70 Z" fill={c} /><Circle cx={100} cy={38} r={7} fill={c} /><Rect x={68} y={64} width={64} height={9} rx={4} fill="#fff" opacity={0.5} /></G>; // ニット帽
  return <G><Ellipse cx={100} cy={70} rx={50} ry={9} fill={c} /><Path d="M76 70 Q78 44 100 44 Q122 44 124 70 Z" fill={c} /><Rect x={77} y={62} width={46} height={6} fill="#fff" opacity={0.55} /></G>; // 麦わら帽子
}

function Prop({ code, c }: { code: string; c: string }) {
  switch (code) {
    case 'HGPT': return <G><Line x1={150} y1={150} x2={150} y2={78} stroke={INK} strokeWidth={4} strokeLinecap="round" /><Polygon points="150,80 186,92 150,104" fill={c} /></G>; // 旗
    case 'HGPS': return <G><Circle cx={156} cy={140} r={18} fill="#fff" stroke={INK} strokeWidth={4} /><Polygon points="156,126 161,140 156,154 151,140" fill={c} /><Circle cx={156} cy={140} r={2.5} fill={INK} /></G>; // 方位磁針
    case 'HGIT': return <G><Polygon points="146,132 176,116 176,156 146,142" fill={c} /><Rect x={138} y={130} width={10} height={14} rx={3} fill={INK} /><Path d="M182 124 Q190 136 182 148" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" /></G>; // メガホン
    case 'HGIS': return <G><Polygon points="140,128 192,108 160,150 156,136" fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" /><Line x1={156} y1={136} x2={192} y2={108} stroke={INK} strokeWidth={2} /><Path d="M126 160 Q140 150 150 152" stroke={c} strokeWidth={3} strokeDasharray="4 5" fill="none" /></G>; // 紙飛行機
    case 'HCPT': return <G><Polygon points="138,118 156,112 172,118 188,112 188,150 172,156 156,150 138,156" fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" /><Line x1={156} y1={112} x2={156} y2={150} stroke={INK} strokeWidth={2} /><Line x1={172} y1={118} x2={172} y2={156} stroke={INK} strokeWidth={2} /><Circle cx={164} cy={132} r={4} fill={c} /></G>; // 地図
    case 'HCPS': return <G><Rect x={138} y={120} width={52} height={30} rx={5} fill="#fff" stroke={INK} strokeWidth={3} /><Line x1={170} y1={120} x2={170} y2={150} stroke={INK} strokeWidth={2} strokeDasharray="3 3" /><Rect x={144} y={128} width={20} height={5} rx={2} fill={c} /><Rect x={144} y={137} width={14} height={4} rx={2} fill={INK} opacity={0.4} /></G>; // 切符
    case 'HCIT': return <G><Path d="M136 150 L140 134 Q144 124 154 124 L172 124 Q182 124 186 134 L190 150 Z" fill={c} /><Rect x={146} y={128} width={30} height={10} rx={3} fill="#fff" opacity={0.85} /><Circle cx={148} cy={152} r={7} fill={INK} /><Circle cx={178} cy={152} r={7} fill={INK} /></G>; // 車
    case 'HCIS': return <G><Line x1={150} y1={150} x2={162} y2={96} stroke={INK} strokeWidth={2} /><Ellipse cx={166} cy={80} rx={18} ry={22} fill={c} /><Path d="M158 70 Q162 64 168 64" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} /><Polygon points="162,101 170,101 166,96" fill={c} /></G>; // 風船
    case 'DGPT': return <G><Line x1={150} y1={156} x2={150} y2={92} stroke={INK} strokeWidth={4} strokeLinecap="round" /><Path d="M118 96 Q150 60 182 96 Z" fill={c} /><Path d="M118 96 Q126 90 134 96 Q142 90 150 96 Q158 90 166 96 Q174 90 182 96" fill="#fff" opacity={0.4} /></G>; // ガイドの傘
    case 'DGPS': return <G><Circle cx={160} cy={126} r={16} fill="#fff" stroke={INK} strokeWidth={5} /><Line x1={149} y1={138} x2={138} y2={152} stroke={INK} strokeWidth={6} strokeLinecap="round" /><Path d="M152 120 Q156 114 162 114" stroke={c} strokeWidth={3} fill="none" strokeLinecap="round" /></G>; // 虫めがね
    case 'DGIT': return <G><Polygon points="140,152 150,118 166,140" fill={c} /><Circle cx={168} cy={108} r={4} fill="#F7B500" /><Circle cx={182} cy={122} r={3.5} fill="#3E7BDB" /><Circle cx={160} cy={96} r={3} fill="#E8553D" /><Rect x={176} y={100} width={7} height={4} rx={2} fill="#1F9E74" transform="rotate(30 179 102)" /><Rect x={186} y={136} width={7} height={4} rx={2} fill="#E3A21A" transform="rotate(-20 189 138)" /></G>; // クラッカー
    case 'DGIS': return <G><Rect x={136} y={122} width={46} height={32} rx={6} fill={INK} /><Rect x={144} y={116} width={14} height={8} rx={2} fill={INK} /><Circle cx={159} cy={138} r={10} fill="#fff" /><Circle cx={159} cy={138} r={6} fill={c} /><Circle cx={175} cy={128} r={2.5} fill="#fff" /></G>; // カメラ
    case 'DCPT': return <G><Path d="M140 128 L176 128 L172 152 Q158 158 144 152 Z" fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" /><Path d="M176 134 Q188 136 184 146 Q180 150 173 148" stroke={INK} strokeWidth={3} fill="none" /><Path d="M150 120 Q146 112 152 106 M162 120 Q158 112 164 106" stroke={c} strokeWidth={3} fill="none" strokeLinecap="round" /></G>; // ティーカップ
    case 'DCPS': return <G><Path d="M144 108 L176 108 Q176 134 160 136 Q144 134 144 108 Z" fill="#fff" stroke={INK} strokeWidth={3} /><Path d="M147 118 L173 118 Q172 132 160 133 Q148 132 147 118 Z" fill={c} /><Line x1={160} y1={136} x2={160} y2={154} stroke={INK} strokeWidth={3} /><Line x1={148} y1={155} x2={172} y2={155} stroke={INK} strokeWidth={3} strokeLinecap="round" /></G>; // グラス
    case 'DCIT': return <G><Circle cx={162} cy={134} r={22} fill="#fff" /><Path d="M162 134 L162 112 A22 22 0 0 1 181 123 Z" fill="#E8553D" /><Path d="M162 134 L181 145 A22 22 0 0 1 162 156 Z" fill="#3E7BDB" /><Path d="M162 134 L143 145 A22 22 0 0 1 143 123 Z" fill={c} /><Circle cx={162} cy={134} r={22} fill="none" stroke={INK} strokeWidth={3} /><Circle cx={162} cy={134} r={4} fill="#fff" stroke={INK} strokeWidth={2} /></G>; // ビーチボール
    default: return <G><Path d="M138 124 Q152 118 162 124 L162 154 Q152 148 138 154 Z" fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" /><Path d="M162 124 Q172 118 186 124 L186 154 Q172 148 162 154 Z" fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><Line x1={144} y1={132} x2={156} y2={130} stroke={INK} strokeWidth={2} opacity={0.5} /><Line x1={144} y1={140} x2={156} y2={138} stroke={INK} strokeWidth={2} opacity={0.5} /></G>; // 本（DCIS）
  }
}

/** viewBox 0 0 200 240 の中に描く。x・y・size で置き場所と大きさを決める */
export function DnaChar({ code, x = 0, y = 0, size = 200 }: { code: string; x?: number; y?: number; size?: number }) {
  const fam = code.slice(0, 2);
  const f = FAMILIES[fam] ?? FAMILIES.HG;
  const solo = code[3] === 'S';
  const k = size / 200;
  return (
    <G transform={`translate(${x} ${y}) scale(${k})`}>
      <Ellipse cx={100} cy={226} rx={58} ry={9} fill={INK} opacity={0.12} />
      {/* 脚 */}
      <Rect x={80} y={176} width={16} height={46} rx={8} fill={INK} />
      <Rect x={104} y={176} width={16} height={46} rx={8} fill={INK} />
      <Rect x={74} y={214} width={24} height={10} rx={5} fill={INK} />
      <Rect x={102} y={214} width={24} height={10} rx={5} fill={INK} />
      {/* 体 */}
      <Path d="M64 186 Q62 126 100 118 Q138 126 136 186 Z" fill={f.color} />
      {solo ? <Path d="M70 132 Q60 150 66 176 L78 176 L78 136 Z" fill={INK} opacity={0.75} /> : <Path d="M86 122 L100 140 L114 122" stroke="#fff" strokeWidth={4} fill="none" strokeLinejoin="round" opacity={0.9} />}
      {/* 腕 */}
      <Path d="M68 140 Q50 160 60 176" stroke={f.color} strokeWidth={14} fill="none" strokeLinecap="round" />
      <Path d="M132 140 Q146 146 146 140" stroke={f.color} strokeWidth={14} fill="none" strokeLinecap="round" />
      <Circle cx={60} cy={178} r={8} fill={SKIN} />
      {/* 頭 */}
      <Circle cx={100} cy={86} r={32} fill={SKIN} />
      <Path d="M70 82 Q72 58 100 56 Q128 58 130 82 Q118 70 100 72 Q82 70 70 82 Z" fill={INK} />
      <Circle cx={89} cy={90} r={3.6} fill={INK} />
      <Circle cx={111} cy={90} r={3.6} fill={INK} />
      <Path d="M92 102 Q100 109 108 102" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Circle cx={82} cy={100} r={5} fill="#F59AA8" opacity={0.55} />
      <Circle cx={118} cy={100} r={5} fill="#F59AA8" opacity={0.55} />
      <Hat fam={fam} c={f.color} />
      {/* 持ち物と、それを持つ手 */}
      <Prop code={code} c={f.color} />
      <Circle cx={148} cy={142} r={8} fill={SKIN} />
    </G>
  );
}
