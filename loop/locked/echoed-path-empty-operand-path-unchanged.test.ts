import { describe, it, expect } from 'vitest';

import { withoutEchoedPathHeader } from '../../../src/native/parsers/echoedPath.js';

describe('withoutEchoedPathHeader with an empty operand path', () => {
  it('keeps a leading colon line when no path identifies the header', () => {
    expect(withoutEchoedPathHeader(':\nhello\n', '')).toBe(':\nhello\n');
  });

  it('keeps an architecture-looking first line when no path identifies the header', () => {
    expect(withoutEchoedPathHeader(' [arm64]:\nhello\n', '')).toBe(
      ' [arm64]:\nhello\n',
    );
  });
});