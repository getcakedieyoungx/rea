import { describe, it, expect } from 'vitest';

import { watString } from '../../../src/wasm/WabtString.js';

describe('WABT WAT custom-section name scanning', () => {
  it('reports a name whose escape consumes the terminator as incomplete', () => {
    // "ab\" : the trailing backslash escapes past the end of the input, so the
    // custom-section name is unterminated rather than carrying an unknown escape.
    expect(() => watString('ab\\', 0)).toThrow(
      /Incomplete WABT custom-section name\./u,
    );
  });
});