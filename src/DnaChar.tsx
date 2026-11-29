// 旅のDNA 16タイプのイラスト（Tripfold オリジナル。assets/dna/*.jpg）
import { Image, ImageStyle, StyleProp } from 'react-native';

export const DNA_IMG: Record<string, any> = {
  HGPT: require('../assets/dna/hgpt.jpg'),
  HGPS: require('../assets/dna/hgps.jpg'),
  HGIT: require('../assets/dna/hgit.jpg'),
  HGIS: require('../assets/dna/hgis.jpg'),
  HCPT: require('../assets/dna/hcpt.jpg'),
  HCPS: require('../assets/dna/hcps.jpg'),
  HCIT: require('../assets/dna/hcit.jpg'),
  HCIS: require('../assets/dna/hcis.jpg'),
  DGPT: require('../assets/dna/dgpt.jpg'),
  DGPS: require('../assets/dna/dgps.jpg'),
  DGIT: require('../assets/dna/dgit.jpg'),
  DGIS: require('../assets/dna/dgis.jpg'),
  DCPT: require('../assets/dna/dcpt.jpg'),
  DCPS: require('../assets/dna/dcps.jpg'),
  DCIT: require('../assets/dna/dcit.jpg'),
  DCIS: require('../assets/dna/dcis.jpg'),
};

export function DnaPic({ code, size, style }: { code: string; size: number; style?: StyleProp<ImageStyle> }) {
  return <Image source={DNA_IMG[code] ?? DNA_IMG.HGPT} style={[{ width: size, height: size, borderRadius: size * 0.08 }, style]} />;
}
