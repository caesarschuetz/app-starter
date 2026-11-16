import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useI18n } from '@/contexts/LanguageContext';
import { useTheme } from '@/theme';
import { Text } from '../ui/Text';
import { MaxAvatar } from './MaxAvatar';

/** Top bar of a conversation with Max: back button, avatar, name and role. */
export function MaxHeader() {
  const { t } = useI18n();
  const { colors, spacing } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        backgroundColor: colors.surface,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        hitSlop={12}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
      >
        <Ionicons name="chevron-back" size={26} color={colors.primary} />
      </Pressable>
      <MaxAvatar />
      <View style={{ flex: 1 }}>
        <Text variant="label">{t('max.name')}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success }} />
          <Text variant="caption" muted>
            {t('max.role')}
          </Text>
        </View>
      </View>
    </View>
  );
}
