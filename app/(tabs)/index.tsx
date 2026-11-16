import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { IconBadge, ProgressBar } from '@/components/place';
import { Card, Screen, Text } from '@/components/ui';
import { useI18n } from '@/contexts/LanguageContext';
import { eventKey, getLifeEvent, LIFE_EVENTS } from '@/features/lifeEvents/catalog';
import { completedSteps, isFinished } from '@/features/lifeEvents/progress';
import { useNow } from '@/features/lifeEvents/useNow';
import { services, type PlaceRequest } from '@/services';
import { useTheme } from '@/theme';

export default function Home() {
  const { t } = useI18n();
  const { colors, spacing, radius } = useTheme();
  const [requests, setRequests] = useState<PlaceRequest[]>([]);
  const now = useNow();

  useFocusEffect(
    useCallback(() => {
      services.requests
        .list()
        .then(setRequests)
        .catch((e) => services.monitoring.captureException(e, { where: 'home.requests' }));
    }, [])
  );

  return (
    <Screen scroll edges={['top']}>
      <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
        <Text variant="label" muted>
          {t('home.greeting')}
        </Text>
        <Text variant="display">{t('home.title')}</Text>
        <Text muted>{t('home.subtitle')}</Text>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
        {LIFE_EVENTS.map((event) => (
          <Pressable
            key={event.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/event/[id]', params: { id: event.id } })}
            style={({ pressed }) => ({
              width: '47.8%',
              minHeight: 150,
              padding: spacing.lg,
              gap: spacing.sm,
              borderRadius: radius.lg,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
              opacity: pressed ? 0.85 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            })}
          >
            <IconBadge name={event.icon} />
            <Text variant="label" style={{ fontSize: 16, lineHeight: 21 }}>
              {t(eventKey(event.id, 'title'))}
            </Text>
            <Text variant="caption" muted>
              {t(eventKey(event.id, 'teaser'))}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ gap: spacing.md }}>
        <Text variant="heading">{t('home.inProgress')}</Text>
        {requests.length === 0 ? (
          <Card>
            <Text muted>{t('home.empty')}</Text>
          </Card>
        ) : (
          requests.map((request) => {
            const event = getLifeEvent(request.eventId);
            if (!event) return null;
            const done = completedSteps(request.createdAt, request.stepCount, now);
            const finished = isFinished(done, request.stepCount);
            return (
              <Card
                key={request.id}
                onPress={() =>
                  router.push({ pathname: '/request/[id]', params: { id: request.id } })
                }
                style={{ gap: spacing.md }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                  <IconBadge name={event.icon} size={40} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text variant="label">{t(eventKey(event.id, 'title'))}</Text>
                    <Text variant="caption" color={finished ? colors.success : colors.textMuted}>
                      {finished
                        ? t('home.finished')
                        : t('home.stepOf', {
                            current: Math.min(done + 1, request.stepCount),
                            total: request.stepCount,
                          })}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </View>
                <ProgressBar value={done / request.stepCount} />
              </Card>
            );
          })
        )}
      </View>
    </Screen>
  );
}
