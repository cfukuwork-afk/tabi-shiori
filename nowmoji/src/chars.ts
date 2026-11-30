// 見た目の1文字ずつに分ける。👨‍👩‍👧‍👦・👍🏽・🇯🇵・é（合成）を1文字として数える（サーバーの数え方と合わせる）
const SEG: any = typeof Intl !== 'undefined' && (Intl as any).Segmenter ? new (Intl as any).Segmenter(undefined, { granularity: 'grapheme' }) : null;

const MARK = /^[\p{M}\p{Emoji_Modifier}]$/u;
const joins = (cp: number, ch: string) =>
  MARK.test(ch) ||
  cp === 0x200d || // つなぎ（ZWJ）
  (cp >= 0xfe00 && cp <= 0xfe0f) || // 字形の選択
  (cp >= 0x1f3fb && cp <= 0x1f3ff) || // 肌の色
  (cp >= 0x0300 && cp <= 0x036f) || (cp >= 0x1ab0 && cp <= 0x1aff) || (cp >= 0x20d0 && cp <= 0x20ff) || // 合成用の記号
  (cp >= 0x3099 && cp <= 0x309a) || // 濁点・半濁点（合成）
  (cp >= 0xe0020 && cp <= 0xe007f); // タグ（旗）

export function graphemes(s: string): string[] {
  if (SEG) return [...SEG.segment(s)].map((x: any) => x.segment);
  const out: string[] = [];
  let prevZwj = false;
  let ri = 0; // 国旗（地域記号2つで1文字）
  for (const ch of s) {
    const cp = ch.codePointAt(0)!;
    const isRi = cp >= 0x1f1e6 && cp <= 0x1f1ff;
    if (out.length && (joins(cp, ch) || (prevZwj && /\p{Extended_Pictographic}/u.test(ch)) || (isRi && ri % 2 === 1))) out[out.length - 1] += ch;
    else out.push(ch);
    prevZwj = cp === 0x200d;
    ri = isRi ? ri + 1 : 0;
  }
  return out;
}
export const charCount = (s: string) => graphemes(s).length;
