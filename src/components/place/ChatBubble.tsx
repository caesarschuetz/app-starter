import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { useTheme } from '@/theme';
import { Text } from '../ui/Text';

export type ChatBubbleProps = {
  from: 'max' | 'me';
  text?: string;
  children?: React.ReactNode;
};

/** One chat message. Max's bubbles sit left in gray, the user's sit right in blue. */
export function ChatBubble({ from, text, children }: ChatBubbleProps) {
  const { colors, radius, spacing } = useTheme();
  const [appear] = useState(() => new Animated.Value(0));
  const mine = from === 'me';

  useEffect(() => {
    Animated.timing(appear, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [appear]);

  return (
    <Animated.View
      style={{
        opacity: appear,
        transform: [
          { translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) },
        ],
        alignSelf: mine ? 'flex-end' : 'flex-start',
        maxWidth: '84%',
      }}
    >
      <View
        style={{
          backgroundColor: mine ? colors.primary : colors.bubble,
          borderRadius: radius.lg,
          borderBottomRightRadius: mine ? radius.sm : radius.lg,
          borderBottomLeftRadius: mine ? radius.lg : radius.sm,
          paddingHorizontal: spacing.md + 2,
          paddingVertical: spacing.sm + 2,
        }}
      >
        {text ? <Text color={mine ? colors.onPrimary : colors.text}>{text}</Text> : null}
        {children}
      </View>
    </Animated.View>
  );
}

/** Three pulsing dots while Max "types". */
export function TypingBubble() {
  const { colors, radius, spacing } = useTheme();
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 450, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 450, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View
      style={{
        alignSelf: 'flex-start',
        flexDirection: 'row',
        gap: 5,
        backgroundColor: colors.bubble,
        borderRadius: radius.lg,
        borderBottomLeftRadius: radius.sm,
        paddingHorizontal: spacing.md + 2,
        paddingVertical: spacing.md,
      }}
    >
      {[0, 1, 2].map((i) => (
        <Animated.View
          key={i}
          style={{
            width: 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: colors.textMuted,
            opacity: pulse.interpolate({
              inputRange: [0, 1],
              outputRange: i === 1 ? [1, 0.35] : [0.35, 1],
            }),
          }}
        />
      ))}
    </View>
  );
}
