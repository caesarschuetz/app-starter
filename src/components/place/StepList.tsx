import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import type { StepState } from '@/features/lifeEvents/progress';
import { useTheme } from '@/theme';
import { Text } from '../ui/Text';

export type StepItem = { label: string; state?: StepState; hint?: string };

/** Vertical list of steps with a connecting line. Without states every step shows as a plain item. */
export function StepList({ steps }: { steps: StepItem[] }) {
  const { colors, spacing } = useTheme();
  return (
    <View>
      {steps.map((step, i) => {
        const state = step.state;
        const last = i === steps.length - 1;
        const dotColor =
          state === 'done' ? colors.success : state === 'current' ? colors.primary : colors.border;
        return (
          <View key={i} style={{ flexDirection: 'row', gap: spacing.md }}>
            <View style={{ alignItems: 'center', width: 22 }}>
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: state === 'next' || !state ? colors.surface : dotColor,
                  borderWidth: 2,
                  borderColor: state ? dotColor : colors.primary,
                }}
              >
                {state === 'done' ? (
                  <Ionicons name="checkmark" size={14} color={colors.onPrimary} />
                ) : state === 'current' ? (
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: colors.onPrimary,
                    }}
                  />
                ) : (
                  <Text variant="caption" color={state ? colors.textMuted : colors.primary}>
                    {i + 1}
                  </Text>
                )}
              </View>
              {!last ? (
                <View
                  style={{
                    flex: 1,
                    width: 2,
                    minHeight: 14,
                    backgroundColor: state === 'done' ? colors.success : colors.border,
                  }}
                />
              ) : null}
            </View>
            <View style={{ flex: 1, paddingBottom: last ? 0 : spacing.lg, gap: 2 }}>
              <Text muted={state === 'next'} style={{ marginTop: 1 }}>
                {step.label}
              </Text>
              {step.hint ? (
                <Text
                  variant="caption"
                  color={state === 'current' ? colors.primary : colors.textMuted}
                >
                  {step.hint}
                </Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
