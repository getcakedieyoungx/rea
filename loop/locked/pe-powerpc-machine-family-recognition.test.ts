import { describe, it, expect } from 'vitest';

import { decodePeMachine } from '../../../src/domain/peMachine.js';

describe('PE COFF machine decoding recognizes the PowerPC family', () => {
  it('maps the documented PowerPC COFF machine values without an OS override', () => {
    // IMAGE_FILE_MACHINE_POWERPC (0x01f0) and IMAGE_FILE_MACHINE_POWERPCFP
    // (0x01f1) are documented COFF machine values. Today decodePeMachine
    // returns undefined for both, because only x86, x86_64, arm and arm64 are
    // mapped; the returned architecture name matches this repository's
    // PowerPC vocabulary.
    expect(decodePeMachine(0x01f0)).toEqual({
      architecture: 'powerpc',
      nativeOsOverride: false,
    });
    expect(decodePeMachine(0x01f1)).toEqual({
      architecture: 'powerpc',
      nativeOsOverride: false,
    });
  });

  it('keeps the established x86_64 and unsupported-machine results', () => {
    expect(decodePeMachine(0x8664)).toEqual({
      architecture: 'x86_64',
      nativeOsOverride: false,
    });
    expect(decodePeMachine(0x014c)).toEqual({
      architecture: 'x86',
      nativeOsOverride: false,
    });
    expect(decodePeMachine(0x4242)).toBeUndefined();
  });
});