import { describe, it, expect } from 'vitest';
import {
  decodePeMachine,
  peOptionalHeaderMagic,
} from '../../../src/domain/peMachine.js';

describe('PE COFF machine decoding for ARM64X', () => {
  it('recognises IMAGE_FILE_MACHINE_ARM64X as an arm64 image', () => {
    // 0xA64E is the documented COFF machine for ARM64X containers. The decoder
    // currently maps only 0x014c, 0x8664, 0x01c0/0x01c2/0x01c4 and 0xaa64, so
    // this call returns undefined and the image is reported as undecodable.
    // Fails today: expected { architecture: 'arm64', nativeOsOverride: false }.
    expect(decodePeMachine(0xa64e)).toEqual({
      architecture: 'arm64',
      nativeOsOverride: false,
    });
  });

  it('keeps the existing arm64 family and override handling unchanged', () => {
    expect(decodePeMachine(0xaa64)).toEqual({
      architecture: 'arm64',
      nativeOsOverride: false,
    });
    expect(decodePeMachine(0x014c)).toEqual({
      architecture: 'x86',
      nativeOsOverride: false,
    });
    expect(decodePeMachine(0x8664)).toEqual({
      architecture: 'x86_64',
      nativeOsOverride: false,
    });
    expect(decodePeMachine(0x01c4)).toEqual({
      architecture: 'arm',
      nativeOsOverride: false,
    });
    // Unknown machines stay undecoded rather than being guessed.
    expect(decodePeMachine(0x1234)).toBeUndefined();
    expect(peOptionalHeaderMagic('arm64')).toBe(0x20b);
    expect(peOptionalHeaderMagic('x86')).toBe(0x10b);
  });
});