/**
 * How far a request has come. In this prototype progress is simulated from the start time,
 * so a demo shows movement: one step is completed every `stepMs`.
 */
export const DEMO_STEP_MS = 60_000;

export type StepState = 'done' | 'current' | 'next';

/** Number of completed steps (0..stepCount) at `now`. */
export function completedSteps(
  createdAt: string,
  stepCount: number,
  now: number,
  stepMs: number = DEMO_STEP_MS
): number {
  const started = Date.parse(createdAt);
  if (Number.isNaN(started) || stepCount <= 0 || stepMs <= 0) return 0;
  const elapsed = Math.max(0, now - started);
  return Math.min(stepCount, Math.floor(elapsed / stepMs));
}

/** State of each step: everything before `completed` is done, the next one is current. */
export function stepStates(completed: number, stepCount: number): StepState[] {
  return Array.from({ length: stepCount }, (_, i) =>
    i < completed ? 'done' : i === completed ? 'current' : 'next'
  );
}

export function isFinished(completed: number, stepCount: number): boolean {
  return stepCount > 0 && completed >= stepCount;
}
