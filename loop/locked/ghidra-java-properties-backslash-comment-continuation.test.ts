import { describe, it, expect } from 'vitest';

import { parseGhidraJavaProperties } from '../../../src/ghidra/GhidraJavaProperties.js';

describe('parseGhidraJavaProperties logical line continuations', () => {
  it('ends a comment line at its physical line even when it ends with a backslash', () => {
    // Java Properties.load strips comment lines (`#`/`!`) before joining
    // backslash continuations. Current code flips `continuing = true` for the
    // comment and then swallows the following physical line into the comment,
    // so the `b` key disappears entirely and only `a` (with the comment
    // suffix glued on) is produced.
    const parsed = parseGhidraJavaProperties('# comment \\\nb=2\n');

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.value.get('b')).toBe('2');
    expect(parsed.value.get('a')).toBeUndefined();
  });

  it('still joins real value continuations and skips a plain comment', () => {
    const parsed = parseGhidraJavaProperties(
      '# plain comment\na=1\\\n  2\n',
    );

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.value.get('a')).toBe('12');
    expect(parsed.value.get('b')).toBeUndefined();
  });
});