import { describe, it, expect } from 'vitest';

import { readinessFindingOrder } from '../../../src/domain/reconstructionReadinessFindingHelpers.js';
import { compareUnicodeCodePoints } from '../../../src/domain/unicodeCodePointOrder.js';

type Finding = {
  readonly code: string;
  readonly stage_id: string;
  readonly status: 'observed' | 'unknown';
  readonly detail: string;
  readonly evidence_ids: readonly string[];
};

const finding = (detail: string): Finding => ({
  code: 'referenced-evidence-missing',
  stage_id: 'reconstruct-entrypoints',
  status: 'unknown',
  detail,
  evidence_ids: [],
});

describe('readinessFindingOrder uses canonical code-point order for its key', () => {
  it('orders a detail above U+FFFF after one inside the BMP', () => {
    // The composite key ends with the free-text `detail`. Plain `<` on strings
    // compares UTF-16 code units, so an astral character (surrogate lead
    // 0xD83D…) sorts before U+FFFF even though its code point (0x1F600) is
    // greater. Every other canonical ordering in this repo uses
    // compareUnicodeCodePoints, so the composite key must too.
    // Fails today: the first comparison returns -1 instead of a positive value.
    expect(readinessFindingOrder(finding('\u{1F600}'), finding('\uFFFF'))).toBeGreaterThan(0);
    expect(readinessFindingOrder(finding('\uFFFF'), finding('\u{1F600}'))).toBeLessThan(0);

    // A detail that only differs by an astral prefix must not compare equal.
    expect(
      readinessFindingOrder(finding('\u{1F600}/a.ts'), finding('\u{1F600}/')),
    ).toBeGreaterThan(0);
  });

  it('sorts findings in the same order as the shared code-point comparator', () => {
    const details = ['\uFFFF', '\u{1F600}', 'a', '\uE000', '\u{10FFFF}'];
    const sorted = [...details].sort((left, right) =>
      readinessFindingOrder(finding(left), finding(right)),
    );
    expect(sorted).toEqual([...details].sort(compareUnicodeCodePoints));

    // Identical keys stay equal, so the comparator remains a strict weak order.
    expect(readinessFindingOrder(finding('same'), finding('same'))).toBe(0);
  });
});