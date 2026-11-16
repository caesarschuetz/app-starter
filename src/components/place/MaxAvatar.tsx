import { View } from 'react-native';
import { useTheme } from '@/theme';
import { Text } from '../ui/Text';

/** Round "M" avatar for Max, the Place advisor. */
export function MaxAvatar({ size = 36 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text variant="label" color={colors.onPrimary} style={{ fontSize: size * 0.42 }}>
        M
      </Text>
    </View>
  );
}
