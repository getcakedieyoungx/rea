import { afterEach, describe, it, expect, vi } from 'vitest';

import { scheduleProcessInterval } from '../../../src/process/capture/ProcessTimer.js';

// Node schedules any delay above this signed 32-bit boundary as a 1 ms timer,
// so handing it straight to setInterval silently shortens a long interval.
const MAXIMUM_TIMER_DELAY = 2_147_483_647;

const captureScheduledDelays = (): number[] => {
  const delays: number[] = [];
  vi.stubGlobal('setInterval', (handler: () => void, delay?: number) => {
    delays.push(delay ?? 0);
    return { handler, unref: () => undefined, ref: () => undefined };
  });
  vi.stubGlobal('clearInterval', () => undefined);
  vi.stubGlobal('setTimeout', (handler: () => void, delay?: number) => {
    delays.push(delay ?? 0);
    return { handler, unref: () => undefined, ref: () => undefined };
  });
  vi.stubGlobal('clearTimeout', () => undefined);
  return delays;
};

describe('scheduleProcessInterval long intervals', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('never hands the host timer a delay beyond the 32-bit timer limit', () => {
    const delays = captureScheduledDelays();

    const timer = scheduleProcessInterval(() => undefined, 5_000_000_000);
    timer.cancel();

    // One 5_000_000_000 ms timer cannot exist: Node would fire it after 1 ms,
    // so the requested interval must be scheduled as bounded consecutive timers.
    expect(delays.length).toBeGreaterThan(0);
    expect(delays.every((delay) => delay > 0 && delay <= MAXIMUM_TIMER_DELAY)).toBe(
      true,
    );
  });

  it('keeps an ordinary interval as a single scheduling request', () => {
    const delays = captureScheduledDelays();

    const timer = scheduleProcessInterval(() => undefined, 250);
    timer.cancel();

    expect(delays).toEqual([250]);
  });
});