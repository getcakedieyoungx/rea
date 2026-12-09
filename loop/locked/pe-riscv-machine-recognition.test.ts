import { describe, it, expect } from 'vitest';
import { decodePeMachine } from '../../../src/domain/peMachine.js';

describe('PE COFF machine decoding recognizes RISC-V images', () => {
  it('maps the RISC-V 32 and 64-bit machine values without an OS override', () => {
    expect(decodePeMachine(0x5032)).toEqual({
      architecture: 'riscv',
      nativeOsOverride: false,
    });
    expect(decodePeMachine(0x5064)).toEqual({
      architecture: 'riscv',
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