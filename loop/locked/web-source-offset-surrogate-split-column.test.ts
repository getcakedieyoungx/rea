import { describe, it, expect } from 'vitest';

import { webSourceOffset } from '../../../src/domain/webSourcePosition.js';

describe('webSourceOffset: a column inside a surrogate pair is not a text position', () => {
  it('returns undefined instead of an offset that splits an astral character', () => {
    // '🎋' is U+1F38B, spelled as the two code units D83C DF8B. Column 1 lands
    // between them, so slicing the source there yields a lone surrogate that
    // no longer names any character the source actually contains. Today the
    // function only compares the column against the line length and returns 1.
    const emoji = '🎋';
    expect(emoji.length).toBe(2);
    expect(webSourceOffset(emoji, { line: 1, column: 1 })).toBeUndefined();
    expect(webSourceOffset(`a${emoji}b`, { line: 1, column: 2 })).toBeUndefined();
    expect(webSourceOffset(`x\n${emoji}`, { line: 2, column: 1 })).toBeUndefined();
  });

  it('still resolves every real character boundary', () => {
    const emoji = '🎋';
    expect(webSourceOffset(emoji, { line: 1, column: 0 })).toBe(0);
    expect(webSourceOffset(emoji, { line: 1, column: 2 })).toBe(2);
    expect(webSourceOffset(`a${emoji}b`, { line: 1, column: 1 })).toBe(1);
    expect(webSourceOffset(`a${emoji}b`, { line: 1, column: 3 })).toBe(3);
    expect(webSourceOffset(`a${emoji}b`, { line: 1, column: 4 })).toBe(4);
    expect(webSourceOffset('plain', { line: 1, column: 5 })).toBe(5);
  });
});