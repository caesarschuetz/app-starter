import { View } from 'react-native';
import { useTheme } from '@/theme';

/** Thin progress bar, `value` from 0 to 1. */
export function ProgressBar({ value }: { value: number }) {
  const { colors, radius } = useTheme();
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <View
      style={{
        height: 6,
        borderRadius: radius.pill,
        backgroundColor: colors.border,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${clamped * 100}%`,
          height: '100%',
          borderRadius: radius.pill,
          backgroundColor: clamped >= 1 ? colors.success : colors.primary,
        }}
      />
    </View>
  );
}
