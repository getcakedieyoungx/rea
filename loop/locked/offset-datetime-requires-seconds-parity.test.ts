import { describe, it, expect } from 'vitest';
import { offsetDateTimeSchema } from '../../../src/domain/offsetDateTime.js';

describe('offsetDateTimeSchema matches the Zod offset date-time accepted set', () => {
  it('rejects an offset timestamp that omits seconds', () => {
    // RED today: the seconds group is optional, so both parse successfully.
    expect(offsetDateTimeSchema.safeParse('2024-01-01T12:00Z').success).toBe(
      false,
    );
    expect(
      offsetDateTimeSchema.safeParse('2024-01-01T12:00+05:30').success,
    ).toBe(false);
  });

  it('accepts canonical timestamps with seconds and optional fractions', () => {
    expect(offsetDateTimeSchema.safeParse('2024-01-01T12:00:00Z').success).toBe(
      true,
    );
    expect(
      offsetDateTimeSchema.safeParse('2024-01-01T12:00:00.250+05:30').success,
    ).toBe(true);
  });
});