import { describe, it, expect } from 'vitest';
import { pwntoolsInputBytes } from '../../../src/native/pwntools/PwntoolsInputLimit.js';

describe('pwntoolsInputBytes value grammar', () => {
  it('rejects a decimal value that carries a trailing line feed', () => {
    // `$` in `^[1-9]\d*$` also matches before a final LF, so "2048\n" passes the
    // regex and Number("2048\n") silently yields 2048. The setting is documented
    // as a bare decimal integer, so a line-terminated value is malformed.
    const result = pwntoolsInputBytes({
      REA_PWNTOOLS_MAX_INPUT_BYTES: '2048\n',
    });
    expect(result).toEqual({ configured: false, error: expect.any(String) });
  });

  it('still accepts a bare decimal integer within range', () => {
    expect(
      pwntoolsInputBytes({ REA_PWNTOOLS_MAX_INPUT_BYTES: '2048' }),
    ).toEqual({ configured: true, bytes: 2048 });
    expect(
      pwntoolsInputBytes({ REA_PWNTOOLS_MAX_INPUT_BYTES: '0' }),
    ).toEqual({ configured: false, error: expect.any(String) });
  });
});