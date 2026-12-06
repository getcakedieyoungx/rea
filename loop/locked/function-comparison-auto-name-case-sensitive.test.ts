import { describe, it, expect } from 'vitest';

import { isAutoName } from '../../../src/domain/functionComparisonNormalization.js';

describe('address-derived procedure name recognition', () => {
  it('keeps mixed-case user symbols out of the auto-name projection', () => {
    // The regex carries an `i` flag, so `sub_40100A` and `Sub_401000` match
    // `sub_[0-9a-f]+` even though no producer ever emits those spellings:
    // radare2 prints lowercase `sub_`/`fcn.` with lowercase hex, Ghidra prints
    // `FUN_` with lowercase hex. A match here changes `function_match` from
    // `mismatched` to `ambiguous`, so a stable user symbol stops being
    // comparable across artifacts.
    expect(isAutoName('sub_40100A')).toBe(false);
  });

  it('still recognizes the spellings producers actually emit', () => {
    expect(isAutoName('sub_401000')).toBe(true);
    expect(isAutoName('fcn.00401000')).toBe(true);
    expect(isAutoName('FUN_00401000')).toBe(true);
    expect(isAutoName('main')).toBe(false);
  });
});