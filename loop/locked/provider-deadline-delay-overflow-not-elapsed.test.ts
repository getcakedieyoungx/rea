import { describe, it, expect } from 'vitest';

import { waitForAbortableDelay } from '../../../src/process/ProviderDeadline.js';

// Node schedules any setTimeout delay above this signed 32-bit boundary as a
// 1 ms timer and warns with TimeoutOverflowWarning.
const TIMER_SAFE_MAXIMUM_MS = 2_147_483_647;

describe('waitForAbortableDelay: delay above the signed 32-bit timer range', () => {
  it('does not report "elapsed" after ~1 ms when days of the delay remain', async () => {
    const controller = new AbortController();
    // Clamping happens inside the helper, so the requested delay itself is what
    // overflows: 2147483648 ms (~24.8 days) cannot be armed as a real timer.
    const pending = waitForAbortableDelay(
      TIMER_SAFE_MAXIMUM_MS + 1,
      controller.signal,
    );
    const early = await Promise.race([
      pending,
      new Promise<'still-pending'>((resolve) => {
        setTimeout(() => resolve('still-pending'), 50);
      }),
    ]);
    controller.abort();
    await pending;
    // Failing expectation today: the clamped 1 ms timer resolves the wait as
    // "elapsed" immediately, so `early` is 'elapsed' instead of 'still-pending'.
    expect(early).toBe('still-pending');
  });

  it('still reports "elapsed" for a delay inside the timer range', async () => {
    await expect(waitForAbortableDelay(0)).resolves.toBe('elapsed');
  });
});