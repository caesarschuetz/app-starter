import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import type { IconName } from '@/features/lifeEvents/catalog';
import { useTheme } from '@/theme';

/** Icon on a soft brand-colored square. */
export function IconBadge({ name, size = 44 }: { name: IconName; size?: number }) {
  const { colors, radius } = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius.md,
        backgroundColor: colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons name={name} size={size * 0.5} color={colors.primary} />
    </View>
  );
}
