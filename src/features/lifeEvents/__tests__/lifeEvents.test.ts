import { translate, translations, type Language } from '@/i18n';
import { createMockRequests } from '@/services/requests/mock';
import { createMockStorage } from '@/services/storage/mock';
import {
  eventKey,
  eventKeys,
  formatUsd,
  getLifeEvent,
  isLifeEventId,
  LIFE_EVENTS,
} from '../catalog';
import { completedSteps, DEMO_STEP_MS, isFinished, stepStates } from '../progress';

describe('life event catalog', () => {
  it('has unique ids and at least one question, step and price per event', () => {
    const ids = LIFE_EVENTS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const event of LIFE_EVENTS) {
      expect(event.questions.length).toBeGreaterThan(0);
      expect(event.steps.length).toBeGreaterThan(0);
      expect(event.priceUsd).toBeGreaterThan(0);
      for (const q of event.questions) expect(q.options.length).toBeGreaterThanOrEqual(2);
    }
  });

  it.each(Object.keys(translations) as Language[])('has every text in %s', (lang) => {
    for (const event of LIFE_EVENTS) {
      for (const key of eventKeys(event)) {
        // translate() returns the key itself when the text is missing
        expect([lang, key, translate(lang, key) !== key]).toEqual([lang, key, true]);
      }
    }
  });

  it('builds keys and looks events up', () => {
    expect(eventKey('newJob', 'q1')).toBe('events.newJob.q1');
    expect(getLifeEvent('baby')?.id).toBe('baby');
    expect(getLifeEvent('unknown')).toBeUndefined();
    expect(isLifeEventId('moving')).toBe(true);
    expect(isLifeEventId(42)).toBe(false);
  });

  it('formats dollars', () => {
    expect(formatUsd(149)).toBe('$149');
    expect(formatUsd(1200)).toBe('$1,200');
  });
});

describe('progress', () => {
  const start = '2026-11-16T12:00:00.000Z';
  const t0 = Date.parse(start);

  it('completes one step per interval and stops at the last step', () => {
    expect(completedSteps(start, 4, t0)).toBe(0);
    // 59 s after start: still 0 (one step needs 60 s)
    expect(completedSteps(start, 4, t0 + DEMO_STEP_MS - 1000)).toBe(0);
    // 2.5 intervals -> 2 steps done
    expect(completedSteps(start, 4, t0 + 2.5 * DEMO_STEP_MS)).toBe(2);
    // 10 intervals, but only 4 steps exist
    expect(completedSteps(start, 4, t0 + 10 * DEMO_STEP_MS)).toBe(4);
  });

  it('handles clock skew, bad dates and empty plans', () => {
    expect(completedSteps(start, 4, t0 - 5000)).toBe(0);
    expect(completedSteps('not a date', 4, t0)).toBe(0);
    expect(completedSteps(start, 0, t0 + 10 * DEMO_STEP_MS)).toBe(0);
  });

  it('marks done, current and next steps', () => {
    expect(stepStates(0, 3)).toEqual(['current', 'next', 'next']);
    expect(stepStates(2, 3)).toEqual(['done', 'done', 'current']);
    expect(stepStates(3, 3)).toEqual(['done', 'done', 'done']);
    expect(isFinished(3, 3)).toBe(true);
    expect(isFinished(2, 3)).toBe(false);
    expect(isFinished(0, 0)).toBe(false);
  });
});

describe('mock requests', () => {
  const input = {
    eventId: 'newJob' as const,
    answers: [{ question: 'q1', option: 'q1o1' }],
    priceUsd: 149,
    stepCount: 4,
  };

  it('creates, persists and lists newest first', async () => {
    const storage = createMockStorage();
    let clock = Date.parse('2026-11-16T10:00:00.000Z');
    const requests = createMockRequests(storage, () => new Date(clock));
    const first = await requests.create(input);
    clock += 1000;
    const second = await requests.create({ ...input, eventId: 'baby', priceUsd: 199 });

    // A fresh instance with the same storage sees both (like an app restart).
    const reloaded = createMockRequests(storage);
    expect((await reloaded.list()).map((r) => r.id)).toEqual([second.id, first.id]);
    expect(await reloaded.get(first.id)).toEqual(first);
    expect(await reloaded.get('missing')).toBeNull();
    expect(first.createdAt).toBe('2026-11-16T10:00:00.000Z');
  });

  it('rejects a request without steps and survives corrupt storage', async () => {
    const storage = createMockStorage();
    await expect(createMockRequests(storage).create({ ...input, stepCount: 0 })).rejects.toThrow();
    await storage.setItem('requests', '{not json');
    expect(await createMockRequests(storage).list()).toEqual([]);
  });
});
