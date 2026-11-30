import { describe, it, expect } from 'vitest';
import { windowAnnotationText } from '../../../src/domain/signals/annotationTextWindow.js';

describe('annotation text window paging contract', () => {
  it('pages from the first line for a negative offset instead of claiming lines it did not return', () => {
    const page = windowAnnotationText('first\nsecond\n', -1, 1);

    expect(page.annotations_text).toBe('first\n');
    expect(page.output_window.returned_lines).toBe(1);
    expect(page.output_window.total_lines).toBe(2);
    expect(page.output_window.has_more).toBe(true);
  });

  it('returns the whole text for a negative offset when no limit is given', () => {
    const page = windowAnnotationText('first\nsecond\n', -5, null);

    expect(page.annotations_text).toBe('first\nsecond\n');
    expect(page.output_window.returned_lines).toBe(2);
    expect(page.output_window.has_more).toBe(false);
  });
});