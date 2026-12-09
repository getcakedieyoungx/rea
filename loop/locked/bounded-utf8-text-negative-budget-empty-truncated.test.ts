import { describe, it, expect } from 'vitest';

import { boundedUtf8Text } from '../../../src/process/boundedUtf8Text.js';

describe('boundedUtf8Text with a negative byte budget', () => {
  it('reports truncation for empty text instead of claiming it fits', () => {
    // A negative budget cannot hold zero bytes either, so the empty text is
    // still outside the budget. The loop body never runs for "", so the current
    // implementation returns the whole text with truncated: false.
    expect(boundedUtf8Text('', -1)).toEqual({ text: '', truncated: true });
  });

  it('still returns the empty text as complete for a zero budget', () => {
    expect(boundedUtf8Text('', 0)).toEqual({ text: '', truncated: false });
    expect(boundedUtf8Text('ab', 0)).toEqual({ text: '', truncated: true });
  });
});