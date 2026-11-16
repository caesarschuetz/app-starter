/**
 * The life events Place handles, and what each one involves.
 * All user-facing text lives in i18n under `events.<id>.*`; this file only holds structure.
 */
import type { Ionicons } from '@expo/vector-icons';
import type { TranslationKey } from '@/i18n';

export type LifeEventId = 'newJob' | 'baby' | 'carRenewal' | 'moving';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

export type LifeEventQuestion = {
  /** Text key part, e.g. 'q1' -> events.<id>.q1 */
  key: string;
  /** Option key parts, e.g. ['q1o1', 'q1o2'] */
  options: string[];
};

export type LifeEvent = {
  id: LifeEventId;
  icon: IconName;
  /** Demo price shown in the plan. Not charged. */
  priceUsd: number;
  questions: LifeEventQuestion[];
  /** Step key parts Place does, in order. */
  steps: string[];
  /** Key parts for what the customer still does. */
  youDo: string[];
};

const STEPS = ['step1', 'step2', 'step3', 'step4'];
const YOU_DO = ['you1', 'you2'];

export const LIFE_EVENTS: LifeEvent[] = [
  {
    id: 'newJob',
    icon: 'briefcase-outline',
    priceUsd: 149,
    questions: [
      { key: 'q1', options: ['q1o1', 'q1o2'] },
      { key: 'q2', options: ['q2o1', 'q2o2', 'q2o3'] },
      { key: 'q3', options: ['q3o1', 'q3o2', 'q3o3'] },
    ],
    steps: STEPS,
    youDo: YOU_DO,
  },
  {
    id: 'baby',
    icon: 'heart-outline',
    priceUsd: 199,
    questions: [
      { key: 'q1', options: ['q1o1', 'q1o2', 'q1o3'] },
      { key: 'q2', options: ['q2o1', 'q2o2', 'q2o3'] },
      { key: 'q3', options: ['q3o1', 'q3o2'] },
    ],
    steps: STEPS,
    youDo: YOU_DO,
  },
  {
    id: 'carRenewal',
    icon: 'car-outline',
    priceUsd: 49,
    questions: [
      { key: 'q1', options: ['q1o1', 'q1o2', 'q1o3'] },
      { key: 'q2', options: ['q2o1', 'q2o2', 'q2o3'] },
      { key: 'q3', options: ['q3o1', 'q3o2'] },
    ],
    steps: STEPS,
    youDo: YOU_DO,
  },
  {
    id: 'moving',
    icon: 'home-outline',
    priceUsd: 99,
    questions: [
      { key: 'q1', options: ['q1o1', 'q1o2'] },
      { key: 'q2', options: ['q2o1', 'q2o2', 'q2o3'] },
      { key: 'q3', options: ['q3o1', 'q3o2'] },
    ],
    steps: STEPS,
    youDo: YOU_DO,
  },
];

export function isLifeEventId(value: unknown): value is LifeEventId {
  return LIFE_EVENTS.some((e) => e.id === value);
}

export function getLifeEvent(id: unknown): LifeEvent | undefined {
  return LIFE_EVENTS.find((e) => e.id === id);
}

/** i18n key for a part of an event, e.g. eventKey('newJob', 'q1') -> 'events.newJob.q1'. */
export function eventKey(id: LifeEventId, part: string): TranslationKey {
  return `events.${id}.${part}` as TranslationKey;
}

/** Every i18n key an event uses. Used by tests to make sure no text is missing. */
export function eventKeys(event: LifeEvent): TranslationKey[] {
  const parts = [
    'title',
    'teaser',
    'intro',
    ...event.questions.flatMap((q) => [q.key, ...q.options]),
    ...event.steps,
    ...event.youDo,
  ];
  return parts.map((part) => eventKey(event.id, part));
}

/** "$149" style label. */
export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}
