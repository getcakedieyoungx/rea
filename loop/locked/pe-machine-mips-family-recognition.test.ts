import { describe, it, expect } from 'vitest';
import { decodePeMachine } from '../../../src/domain/peMachine.js';

describe('PE COFF machine decoding recognizes the MIPS family', () => {
  it('maps the documented MIPS machine values without an OS override', () => {
    expect(decodePeMachine(0x0162)).toEqual({
      architecture: 'mips',
      nativeOsOverride: false,
    });
    expect(decodePeMachine(0x0166)).toEqual({
      architecture: 'mips',
      nativeOsOverride: false,
    });
  });

  it('keeps the established x86_64 and unsupported-machine results', () => {
    expect(decodePeMachine(0x8664)).toEqual({
      architecture: 'x86_64',
      nativeOsOverride: false,
    });
    expect(decodePeMachine(0x4242)).toBeUndefined();
  });
});