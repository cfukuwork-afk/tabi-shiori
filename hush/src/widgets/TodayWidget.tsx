// ホーム画面・ロック画面のウィジェット：今日の作業時間と、いま作業している友だちの人数
// この関数はウィジェットの中だけで動く（外の変数・関数は使えない）
import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, lineLimit, minimumScaleFactor, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type TodayWidgetProps = {
  todayLabel: string; // 「今日」
  today: string; // 「2時間15分」
  working: string; // 「いま3人が作業中」
  workingN: number;
  room: string;
};

const TodayWidget = (p: TodayWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const bg = '#1B1A26';
  const lamp = '#FFC66B';
  const sub = '#A9A3B8';
  const fam = env.widgetFamily;
  if (fam === 'accessoryCircular') {
    return (
      <VStack spacing={0} modifiers={[widgetURL('hush://')]}>
        <Text modifiers={[font({ size: 18, weight: 'heavy' })]}>{String(p.workingN)}</Text>
        <Text modifiers={[font({ size: 9, weight: 'semibold' }), lineLimit(1), minimumScaleFactor(0.6)]}>Hush</Text>
      </VStack>
    );
  }
  if (fam === 'accessoryRectangular' || fam === 'accessoryInline') {
    return (
      <VStack alignment="leading" spacing={1} modifiers={[widgetURL('hush://')]}>
        <Text modifiers={[font({ size: 12, weight: 'bold' }), lineLimit(1)]}>{`${p.todayLabel} ${p.today}`}</Text>
        <Text modifiers={[font({ size: 14, weight: 'heavy' }), lineLimit(1), minimumScaleFactor(0.7)]}>{p.working}</Text>
        <Text modifiers={[font({ size: 11 }), lineLimit(1)]}>{p.room}</Text>
      </VStack>
    );
  }
  return (
    <VStack alignment="leading" spacing={4} modifiers={[containerBackground(bg, 'widget'), widgetURL('hush://')]}>
      <HStack>
        <Text modifiers={[font({ size: 13, weight: 'heavy' }), foregroundStyle(lamp)]}>Hush</Text>
        <Spacer />
      </HStack>
      <Spacer />
      <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle(sub)]}>{p.todayLabel}</Text>
      <Text modifiers={[font({ size: 24, weight: 'heavy' }), foregroundStyle('#FFFFFF'), lineLimit(1), minimumScaleFactor(0.6)]}>{p.today}</Text>
      <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(p.workingN ? lamp : sub), lineLimit(2)]}>{p.working}</Text>
    </VStack>
  );
};

export default createWidget<TodayWidgetProps>('HushToday', TodayWidget, { todayLabel: '', today: '', working: 'Hush', workingN: 0, room: '' });
