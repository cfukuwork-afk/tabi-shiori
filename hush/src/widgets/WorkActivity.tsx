// ロック画面・ダイナミックアイランドのライブアクティビティ：作業中の時間・目標まで・いっしょに作業している人数
// この関数はウィジェットの中だけで動く（外の変数・関数は使えない）
import { HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { activityBackgroundTint, font, foregroundStyle, lineLimit, padding } from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity, type LiveActivityEnvironment } from 'expo-widgets';

export type WorkActivityProps = {
  what: string; // 何をしているか（勉強・読書…）
  room: string; // 部屋の名前
  start: number; // 休んだ時間を引いた「始めた時刻」（ミリ秒）。経過時間はiPhoneが自分で数える
  paused: boolean;
  pausedText: string; // 休けい中の表示（「休けい中 1:05」）
  goalAt: number; // 目標の時刻（0 = なし）
  goalLabel: string; // 「目標まで」
  with: string; // 「ほか2人が作業中」
};

const WorkActivity = (p: WorkActivityProps, env: LiveActivityEnvironment) => {
  'widget';
  const lamp = '#FFC66B';
  const sub = '#A9A3B8';
  const white = env.isLuminanceReduced ? '#DDDDDD' : '#FFFFFF';
  const start = new Date(p.start);
  const goal = p.goalAt ? new Date(p.goalAt) : null;
  const icon = (p.paused ? 'pause.fill' : 'lamp.desk.fill') as any;
  return {
    banner: (
      <VStack alignment="leading" spacing={6} modifiers={[padding({ all: 14 }), activityBackgroundTint('#1B1A26')]}>
        <HStack spacing={6}>
          <Image systemName={icon} color={lamp} size={14} />
          <Text modifiers={[font({ size: 13, weight: 'heavy' }), foregroundStyle(white), lineLimit(1)]}>{p.what}</Text>
          <Spacer />
          <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle(sub), lineLimit(1)]}>{p.room}</Text>
        </HStack>
        <HStack spacing={8}>
          {p.paused ? (
            <Text modifiers={[font({ size: 30, weight: 'heavy' }), foregroundStyle(sub)]}>{p.pausedText}</Text>
          ) : (
            <Text date={start} dateStyle="timer" modifiers={[font({ size: 30, weight: 'heavy', design: 'rounded' }), foregroundStyle(white)]} />
          )}
          <Spacer />
          {goal && !p.paused ? (
            <VStack alignment="trailing" spacing={1}>
              <Text modifiers={[font({ size: 11, weight: 'bold' }), foregroundStyle(sub)]}>{p.goalLabel}</Text>
              <Text date={goal} dateStyle="relative" modifiers={[font({ size: 14, weight: 'heavy' }), foregroundStyle(lamp)]} />
            </VStack>
          ) : (
            <Text> </Text>
          )}
        </HStack>
        <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(sub), lineLimit(1)]}>{p.with}</Text>
      </VStack>
    ),
    compactLeading: <Image systemName={icon} color={lamp} />,
    compactTrailing: p.paused ? (
      <Text modifiers={[font({ size: 13, weight: 'bold' }), foregroundStyle(sub)]}>II</Text>
    ) : (
      <Text date={start} dateStyle="timer" modifiers={[font({ size: 13, weight: 'bold' }), foregroundStyle(lamp)]} />
    ),
    minimal: <Image systemName={icon} color={lamp} />,
    expandedLeading: (
      <VStack alignment="leading" spacing={2} modifiers={[padding({ leading: 6 })]}>
        <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle(sub), lineLimit(1)]}>{p.what}</Text>
        {p.paused ? (
          <Text modifiers={[font({ size: 22, weight: 'heavy' }), foregroundStyle(sub)]}>{p.pausedText}</Text>
        ) : (
          <Text date={start} dateStyle="timer" modifiers={[font({ size: 22, weight: 'heavy' }), foregroundStyle(white)]} />
        )}
      </VStack>
    ),
    expandedTrailing: (
      <VStack alignment="trailing" spacing={2} modifiers={[padding({ trailing: 6 })]}>
        <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle(sub), lineLimit(1)]}>{goal ? p.goalLabel : p.room}</Text>
        {goal && !p.paused ? <Text date={goal} dateStyle="relative" modifiers={[font({ size: 16, weight: 'heavy' }), foregroundStyle(lamp)]} /> : <Text> </Text>}
      </VStack>
    ),
    expandedBottom: <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(sub), lineLimit(1), padding({ horizontal: 8 })]}>{p.with}</Text>,
  };
};

export default createLiveActivity<WorkActivityProps>('HushWork', WorkActivity);
