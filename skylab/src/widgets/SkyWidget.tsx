// SkyLabo のウィジェット：ロック画面（横長・丸）とホーム画面（小・中）
// 「今のおすすめ」と「次の天文イベント」。アプリが24時間分を時間ごとに渡しておくので、開かなくても時間がたつと切り替わる
// ホーム画面は夜空のグラデーションに、今夜の月の形を添える
// この関数はウィジェットの中だけで動く（外の変数・関数は使えない）
import { AccessoryWidgetBackground, HStack, Image, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, frame, lineLimit, minimumScaleFactor, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type SkyWidgetProps = {
  name: string; // 例：星空
  pct: string; // 例：72%
  when: string; // 例：22:00〜2:00
  color: string;
  place: string;
  next: string; // 例：しぶんぎ座流星群 1/4
  next2?: string; // 中サイズ用の2つ目
  label: string; // 「今夜のおすすめ」
  nextLabel: string; // 「次のイベント」
  moon?: string; // 月の形のアイコン名（moonphase.○○）
};

const SkyWidget = (p: SkyWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const sky = { type: 'linearGradient' as const, colors: ['#24306E', '#121A45', '#070A1C'], startPoint: { x: 0.2, y: 0 }, endPoint: { x: 0.8, y: 1 } };
  const sub = '#A8B0D6';
  const gold = '#FFD27A';
  const moon = (p.moon || 'moonphase.full.moon') as any;
  const fam = env.widgetFamily;
  if (fam === 'accessoryCircular') {
    return (
      <ZStack modifiers={[widgetURL('skylab://')]}>
        <AccessoryWidgetBackground />
        <VStack spacing={0}>
          <Text modifiers={[font({ size: 16, weight: 'heavy' }), lineLimit(1), minimumScaleFactor(0.5)]}>{p.pct}</Text>
          <Text modifiers={[font({ size: 9, weight: 'semibold' }), lineLimit(1), minimumScaleFactor(0.6)]}>{p.name}</Text>
        </VStack>
      </ZStack>
    );
  }
  if (fam === 'accessoryRectangular' || fam === 'accessoryInline') {
    return (
      <VStack alignment="leading" spacing={1} modifiers={[widgetURL('skylab://')]}>
        <HStack spacing={4}>
          <Image systemName={moon} modifiers={[font({ size: 12 })]} />
          <Text modifiers={[font({ size: 13, weight: 'heavy' }), lineLimit(1)]}>{`${p.name} ${p.pct}`}</Text>
          <Spacer />
        </HStack>
        <Text modifiers={[font({ size: 11 }), lineLimit(1), minimumScaleFactor(0.8)]}>{p.when}</Text>
        <Text modifiers={[font({ size: 11, weight: 'semibold' }), lineLimit(1), minimumScaleFactor(0.8)]}>{p.next}</Text>
      </VStack>
    );
  }
  if (fam === 'systemMedium') {
    return (
      <HStack spacing={14} modifiers={[containerBackground(sky, 'widget'), widgetURL('skylab://')]}>
        <VStack alignment="leading" spacing={2} modifiers={[frame({ maxWidth: 9999, alignment: 'leading' })]}>
          <HStack spacing={6}>
            <Text modifiers={[font({ size: 11, weight: 'semibold' }), foregroundStyle(sub), lineLimit(1)]}>{p.label}</Text>
            <Spacer />
          </HStack>
          <Text modifiers={[font({ size: 15, weight: 'heavy' }), foregroundStyle('#FFFFFF'), lineLimit(1)]}>{p.name}</Text>
          <Text modifiers={[font({ size: 42, weight: 'heavy', design: 'rounded' }), foregroundStyle(p.color), lineLimit(1), minimumScaleFactor(0.5)]}>{p.pct}</Text>
          <Text modifiers={[font({ size: 11 }), foregroundStyle(sub), lineLimit(1)]}>{p.when}</Text>
        </VStack>
        <VStack alignment="leading" spacing={4} modifiers={[frame({ maxWidth: 9999, alignment: 'leading' })]}>
          <HStack spacing={4}>
            <Text modifiers={[font({ size: 11, weight: 'semibold' }), foregroundStyle(sub), lineLimit(1)]}>{p.nextLabel}</Text>
            <Spacer />
            <Image systemName={moon} modifiers={[font({ size: 26 }), foregroundStyle('#F4EFD8')]} />
          </HStack>
          <Text modifiers={[font({ size: 13, weight: 'bold' }), foregroundStyle(gold), lineLimit(2), minimumScaleFactor(0.8)]}>{p.next}</Text>
          {p.next2 ? <Text modifiers={[font({ size: 12 }), foregroundStyle('#FFFFFF'), lineLimit(2), minimumScaleFactor(0.8)]}>{p.next2}</Text> : null}
          <Spacer />
          <HStack spacing={3}>
            <Image systemName="location.fill" modifiers={[font({ size: 9 }), foregroundStyle(sub)]} />
            <Text modifiers={[font({ size: 10 }), foregroundStyle(sub), lineLimit(1)]}>{p.place}</Text>
          </HStack>
        </VStack>
      </HStack>
    );
  }
  return (
    <VStack alignment="leading" spacing={2} modifiers={[containerBackground(sky, 'widget'), widgetURL('skylab://')]}>
      <HStack spacing={4}>
        <Text modifiers={[font({ size: 11, weight: 'semibold' }), foregroundStyle(sub), lineLimit(1), minimumScaleFactor(0.8)]}>{p.label}</Text>
        <Spacer />
        <Image systemName={moon} modifiers={[font({ size: 20 }), foregroundStyle('#F4EFD8')]} />
      </HStack>
      <Text modifiers={[font({ size: 14, weight: 'heavy' }), foregroundStyle('#FFFFFF'), lineLimit(1)]}>{p.name}</Text>
      <Text modifiers={[font({ size: 38, weight: 'heavy', design: 'rounded' }), foregroundStyle(p.color), lineLimit(1), minimumScaleFactor(0.5)]}>{p.pct}</Text>
      <Text modifiers={[font({ size: 11 }), foregroundStyle(sub), lineLimit(1)]}>{p.when}</Text>
      <Spacer />
      <HStack spacing={3}>
        <Image systemName="sparkles" modifiers={[font({ size: 10 }), foregroundStyle(gold)]} />
        <Text modifiers={[font({ size: 11, weight: 'semibold' }), foregroundStyle(gold), lineLimit(1), minimumScaleFactor(0.7)]}>{p.next}</Text>
      </HStack>
    </VStack>
  );
};

export default createWidget<SkyWidgetProps>('SkyTonight', SkyWidget, {
  name: 'SkyLabo', pct: '—', when: '', color: '#FFD27A', place: '', next: '', label: 'SkyLabo', nextLabel: '', moon: 'moonphase.full.moon',
});
