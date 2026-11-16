import { Pressable, View } from 'react-native';
import { services } from '@/services';
import { useTheme } from '@/theme';
import { Text } from '../ui/Text';

export type ReplyOption = { id: string; label: string };

/** Quick replies under Max's question. Tapping one answers it. */
export function ReplyChips({
  options,
  onPick,
}: {
  options: ReplyOption[];
  onPick: (id: string) => void;
}) {
  const { colors, radius, spacing } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-end',
        gap: spacing.sm,
      }}
    >
      {options.map((option) => (
        <Pressable
          key={option.id}
          accessibilityRole="button"
          onPress={() => {
            services.haptics.tap();
            onPick(option.id);
          }}
          style={({ pressed }) => ({
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.sm + 2,
            borderRadius: radius.pill,
            borderWidth: 1.5,
            borderColor: colors.primary,
            backgroundColor: pressed ? colors.primarySoft : colors.surface,
          })}
        >
          <Text variant="label" color={colors.primary}>
            {option.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
