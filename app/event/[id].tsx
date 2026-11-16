import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatBubble, MaxHeader, ReplyChips, StepList, TypingBubble } from '@/components/place';
import { Button, Card, Text } from '@/components/ui';
import { useI18n } from '@/contexts/LanguageContext';
import { eventKey, formatUsd, getLifeEvent, type LifeEvent } from '@/features/lifeEvents/catalog';
import { services, type PlaceRequest } from '@/services';
import { useTheme } from '@/theme';

const TYPING_MS = 750;

export default function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const event = getLifeEvent(id);
  const { t } = useI18n();
  const { colors } = useTheme();

  if (!event) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <MaxHeader />
        <Text muted center style={{ marginTop: 40 }}>
          {t('request.notFound')}
        </Text>
      </SafeAreaView>
    );
  }
  return <Conversation event={event} />;
}

function Conversation({ event }: { event: LifeEvent }) {
  const { t } = useI18n();
  const { colors, spacing, radius } = useTheme();
  const scroll = useRef<ScrollViewInstance>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  // Index of the last message Max has finished typing; -1 = still typing the first one.
  const [revealed, setRevealed] = useState(-1);
  const [sending, setSending] = useState(false);
  const [created, setCreated] = useState<PlaceRequest | null>(null);

  const k = (part: string) => t(eventKey(event.id, part));
  const allAnswered = answers.length === event.questions.length;

  useEffect(() => {
    services.analytics.track('life_event_opened', { event_id: event.id });
  }, [event.id]);

  // Max "types" before every new message.
  const typing = revealed !== answers.length;
  useEffect(() => {
    const step = answers.length;
    const timer = setTimeout(() => setRevealed(step), TYPING_MS);
    return () => clearTimeout(timer);
  }, [answers.length]);

  const submit = async () => {
    setSending(true);
    try {
      const request = await services.requests.create({
        eventId: event.id,
        answers: event.questions.map((q, i) => ({ question: q.key, option: answers[i] })),
        priceUsd: event.priceUsd,
        stepCount: event.steps.length,
      });
      services.analytics.track('request_created', {
        event_id: event.id,
        price_usd: event.priceUsd,
      });
      services.haptics.success();
      setCreated(request);
    } catch (e) {
      services.monitoring.captureException(e, { where: 'event.submit' });
    } finally {
      setSending(false);
    }
  };

  const current = event.questions[answers.length];

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
      <MaxHeader />
      <ScrollView
        ref={scroll}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl }}
      >
        <ChatBubble from="max" text={k('intro')} />

        {event.questions.map((q, i) => {
          if (i > answers.length) return null;
          if (i === answers.length && (typing || allAnswered)) return null;
          return (
            <View key={q.key} style={{ gap: spacing.md }}>
              <ChatBubble from="max" text={k(q.key)} />
              {answers[i] ? <ChatBubble from="me" text={k(answers[i])} /> : null}
            </View>
          );
        })}

        {typing && !created ? <TypingBubble /> : null}

        {!typing && current && !created ? (
          <ReplyChips
            options={current.options.map((o) => ({ id: o, label: k(o) }))}
            onPick={(option) => setAnswers((prev) => [...prev, option])}
          />
        ) : null}

        {allAnswered && !typing ? (
          <View style={{ gap: spacing.md }}>
            <ChatBubble from="max" text={t('plan.intro')} />
            <Card style={{ gap: spacing.lg, padding: spacing.xl, borderRadius: radius.lg }}>
              <Text variant="heading">{k('title')}</Text>

              <View style={{ gap: spacing.md }}>
                <Text variant="label" color={colors.primary}>
                  {t('plan.weDo').toUpperCase()}
                </Text>
                <StepList steps={event.steps.map((s) => ({ label: k(s) }))} />
              </View>

              <View style={{ gap: spacing.sm }}>
                <Text variant="label" muted>
                  {t('plan.youDo').toUpperCase()}
                </Text>
                {event.youDo.map((y) => (
                  <View key={y} style={{ flexDirection: 'row', gap: spacing.sm }}>
                    <Ionicons name="person-outline" size={16} color={colors.textMuted} />
                    <Text style={{ flex: 1 }}>{k(y)}</Text>
                  </View>
                ))}
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  paddingTop: spacing.md,
                  borderTopWidth: 1,
                  borderTopColor: colors.border,
                }}
              >
                <View style={{ gap: 2 }}>
                  <Text variant="label" muted>
                    {t('plan.fee')}
                  </Text>
                  <Text variant="caption" muted>
                    {t('plan.demoPrice')}
                  </Text>
                </View>
                <Text variant="title" color={colors.money}>
                  {formatUsd(event.priceUsd)}
                </Text>
              </View>

              {created ? null : (
                <View style={{ gap: spacing.sm }}>
                  <Button title={t('plan.cta')} onPress={submit} loading={sending} />
                  <Button
                    variant="ghost"
                    title={t('plan.restart')}
                    onPress={() => setAnswers([])}
                    disabled={sending}
                  />
                </View>
              )}
            </Card>
          </View>
        ) : null}

        {created ? (
          <Card style={{ gap: spacing.md, padding: spacing.xl, alignItems: 'center' }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: colors.success,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="checkmark" size={32} color={colors.onPrimary} />
            </View>
            <Text variant="heading" center>
              {t('plan.successTitle')}
            </Text>
            <Text muted center>
              {t('plan.successBody')}
            </Text>
            <View style={{ alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.sm }}>
              <Button
                title={t('plan.viewStatus')}
                onPress={() =>
                  router.replace({ pathname: '/request/[id]', params: { id: created.id } })
                }
              />
              <Button variant="ghost" title={t('plan.home')} onPress={() => router.back()} />
            </View>
          </Card>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
