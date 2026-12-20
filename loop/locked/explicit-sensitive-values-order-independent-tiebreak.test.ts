import { describe, it, expect } from 'vitest';

import { redactExplicitText } from '../../../src/domain/explicitSensitiveValues.js';

describe('redactExplicitText', () => {
  it('produces the same redaction regardless of the order of equal-length literals', () => {
    const value = 'xabay';
    const forward = redactExplicitText(value, ['ab', 'ba']);
    const reversed = redactExplicitText(value, ['ba', 'ab']);
    expect(forward).toBe(reversed);
    expect(forward.includes('ab')).toBe(false);
    expect(forward.includes('ba')).toBe(false);
  });

  it('keeps the text when no equal-length literal overlaps another', () => {
    const value = 'one two three';
    const forward = redactExplicitText(value, ['one', 'two', 'six']);
    const shuffled = redactExplicitText(value, ['six', 'two', 'one']);
    expect(forward).toBe(shuffled);
    expect(forward).not.toContain('one');
    expect(forward).not.toContain('two');
  });
});