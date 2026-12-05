import { describe, it, expect } from 'vitest';

import {
  DEFAULT_BROWSER_SCENARIO_CAPTURE_LIMITS,
  browserScenarioCaptureLimitsValuesSchema,
} from '../../../src/domain/browserScenarioCaptureLimits.js';

describe('browser scenario capture limits keep the per-event budget within the total budget', () => {
  it('rejects a per-event allocation budget larger than the total retained-output budget', () => {
    // A single event cannot be allowed to reserve more than the whole capture
    // is allowed to retain, otherwise max_total_event_allocation_bytes bounds
    // nothing. The schema currently accepts this set, so safeParse reports
    // success for an internally contradictory pair of limits.
    const contradictory = {
      ...DEFAULT_BROWSER_SCENARIO_CAPTURE_LIMITS,
      max_event_allocation_bytes:
        DEFAULT_BROWSER_SCENARIO_CAPTURE_LIMITS.max_total_event_allocation_bytes +
        1,
    };
    expect(
      browserScenarioCaptureLimitsValuesSchema.safeParse(contradictory).success,
    ).toBe(false);
  });

  it('still accepts coherent limits, including equality and the shipped defaults', () => {
    expect(
      browserScenarioCaptureLimitsValuesSchema.safeParse(
        DEFAULT_BROWSER_SCENARIO_CAPTURE_LIMITS,
      ).success,
    ).toBe(true);
    // Equality is coherent: one event may consume the entire total budget.
    expect(
      browserScenarioCaptureLimitsValuesSchema.safeParse({
        ...DEFAULT_BROWSER_SCENARIO_CAPTURE_LIMITS,
        max_event_allocation_bytes:
          DEFAULT_BROWSER_SCENARIO_CAPTURE_LIMITS.max_total_event_allocation_bytes,
      }).success,
    ).toBe(true);
    // Unrelated limits still must be positive safe integers.
    expect(
      browserScenarioCaptureLimitsValuesSchema.safeParse({
        ...DEFAULT_BROWSER_SCENARIO_CAPTURE_LIMITS,
        max_events: 0,
      }).success,
    ).toBe(false);
  });
});