import { describe, it, expect } from 'vitest';

import { windowAnnotationText } from '../../../src/domain/signals/annotationTextWindow.js';

describe('annotation text window with a fractional line offset', () => {
  it('does not report a returned line while returning empty text', () => {
    // `offset` is consumed as a line index but never normalized. With offset
    // 0.5 no line ever satisfies `total === offset`, so `start` stays at
    // text.length while `end` is advanced for the matching line: the window
    // claims returned_lines: 1 together with annotations_text: "".
    const page = windowAnnotationText('a\nb\n', 0.5, 1);

    expect(page.output_window.returned_lines).toBeGreaterThan(0);
    expect(page.annotations_text).not.toBe('');
  });

  it('keeps whole-line windows unchanged', () => {
    expect(windowAnnotationText('a\nb\n', 0, 1)).toEqual({
      annotations_text: 'a\n',
      output_window: { total_lines: 2, returned_lines: 1, has_more: true },
    });
    expect(windowAnnotationText('a\nb\n', 1, null)).toEqual({
      annotations_text: 'b\n',
      output_window: { total_lines: 2, returned_lines: 1, has_more: false },
    });
  });
});