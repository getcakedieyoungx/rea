import { describe, it, expect } from 'vitest';

import { windowAnnotationText } from '../../../src/domain/signals/annotationTextWindow.js';

describe('annotation text window with a fractional line limit', () => {
  it('returns at most the floored number of lines for a fractional limit', () => {
    // `returned < limit` with limit 2.5 admits a third line: 0, 1 and 2 are
    // all less than 2.5, so the window returns 3 lines for a 2.5-line request.
    const page = windowAnnotationText('first\nsecond\nthird\nfourth\n', 0, 2.5);

    expect(page.annotations_text).toBe('first\nsecond\n');
    expect(page.output_window).toEqual({
      total_lines: 4,
      returned_lines: 2,
      has_more: true,
    });
  });

  it('keeps whole-number limits unchanged', () => {
    expect(windowAnnotationText('a\nb\nc\n', 0, 2)).toEqual({
      annotations_text: 'a\nb\n',
      output_window: { total_lines: 3, returned_lines: 2, has_more: true },
    });
  });
});