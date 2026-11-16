import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatBubble, IconBadge, MaxAvatar, ProgressBar, StepList } from '@/components/place';
import { Card, Text } from '@/components/ui';
import { useI18n } from '@/contexts/LanguageContext';
import { eventKey, formatUsd, getLifeEvent } from '@/features/lifeEvents/catalog';
import { completedSteps, isFinished, stepStates } from '@/features/lifeEvents/progress';
import { useNow } from '@/features/lifeEvents/useNow';
import { services, type PlaceRequest } from '@/services';
import { useTheme } from '@/theme';

export default function RequestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, language } = useI18n();
  const { colors, spacing } = useTheme();
  const [request, setRequest] = useState<PlaceRequest | null | undefined>(undefined);
  const now = useNow(1000);

  useEffect(() => {
    services.requests
      .get(String(id))
      .then(setRequest)
      .catch((e) => {
        services.monitoring.captureException(e, { where: 'request.get' });
        setRequest(null);
      });
  }, [id]);

  const event = request ? getLifeEvent(request.eventId) : undefined;
  const k = (part: string) => (event ? t(eventKey(event.id, part)) : '');

  const header = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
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
      <Text variant="label" muted>
        {t('request.title')}
      </Text>
    </View>
  );

  if (request === undefined) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>{header}</SafeAreaView>
    );
  }
  if (!request || !event) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        {header}
        <Text muted center style={{ marginTop: 40 }}>
          {t('request.notFound')}
        </Text>
      </SafeAreaView>
    );
  }

  const done = completedSteps(request.createdAt, request.stepCount, now);
  const finished = isFinished(done, request.stepCount);
  const states = stepStates(done, request.stepCount);
  const started = new Date(request.createdAt).toLocaleDateString(
    language === 'de' ? 'de-DE' : 'en-US',
    { month: 'short', day: 'numeric' }
  );
  const hint = { done: t('request.done'), current: t('request.current'), next: t('request.next') };
  const currentStep = event.steps[Math.min(done, event.steps.length - 1)];
  const maxSays = finished ? t('plan.successTitle') : `${t('request.current')}: ${k(currentStep)}`;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
      {header}
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <IconBadge name={event.icon} size={52} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="title">{k('title')}</Text>
            <Text variant="caption" muted>
              {t('request.started', { date: started })} · {formatUsd(request.priceUsd)}
            </Text>
          </View>
        </View>

        <Card style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="label" color={finished ? colors.success : colors.primary}>
              {finished
                ? t('home.finished')
                : t('home.stepOf', { current: done + 1, total: request.stepCount })}
            </Text>
            <Text variant="label" muted>
              {Math.round((done / request.stepCount) * 100)}%
            </Text>
          </View>
          <ProgressBar value={done / request.stepCount} />
        </Card>

        <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-end' }}>
          <MaxAvatar size={30} />
          <View style={{ flex: 1 }}>
            <ChatBubble from="max" text={maxSays} />
          </View>
        </View>

        <Card style={{ padding: spacing.xl }}>
          <StepList
            steps={event.steps.map((s, i) => ({
              label: k(s),
              state: states[i],
              hint: hint[states[i]],
            }))}
          />
        </Card>

        <Card style={{ gap: spacing.sm }}>
          <Text variant="label" muted>
            {t('plan.youDo')}
          </Text>
          {event.youDo.map((y) => (
            <View key={y} style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Ionicons name="person-outline" size={16} color={colors.textMuted} />
              <Text style={{ flex: 1 }}>{k(y)}</Text>
            </View>
          ))}
        </Card>

        <Text variant="caption" muted center>
          {t('request.demoHint')}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
