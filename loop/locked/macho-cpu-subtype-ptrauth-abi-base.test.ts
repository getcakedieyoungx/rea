import { describe, it, expect } from 'vitest';

import { machoCpuSubtypeBase } from '../../../src/domain/apple/machoCpuIdentity.js';

// mach/machine.h:
//   CPU_SUBTYPE_MASK        = 0xff000000  (capability bits: LIB64, ...)
//   CPU_SUBTYPE_PTRAUTH_ABI = 0x00200000  (pointer-authentication ABI flags, arm64e)
//   CPU_SUBTYPE_ARM64E      = 2
// The "base" subtype is the value with both the capability bits and the
// ptrauth ABI flag bits removed, so 0x00200002 and 0x80000002 both denote 2.

describe('machoCpuSubtypeBase', () => {
  it('strips the PTRAUTH_ABI flag bits as well as the capability mask', () => {
    // Fails today: returns 0x00200002 instead of 2.
    expect(machoCpuSubtypeBase(0x00200002)).toBe(2);
  });

  it('keeps capability-flag and plain subtypes on the same identity', () => {
    expect(machoCpuSubtypeBase(0x80000002)).toBe(2);
    expect(machoCpuSubtypeBase(2)).toBe(2);
  });
});