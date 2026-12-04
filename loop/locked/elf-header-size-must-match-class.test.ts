import { describe, it, expect } from 'vitest';

import { readElfFixedHeader } from '../../../src/domain/elfFixedHeader.js';

/** Minimal ELF identification + fixed header with a caller-chosen e_ehsize. */
const elfHeader = (
  elfClass: 1 | 2,
  eEhsize: number,
  totalBytes: number,
): Buffer => {
  const bytes = Buffer.alloc(totalBytes);
  bytes[0] = 0x7f;
  bytes[1] = 0x45; // E
  bytes[2] = 0x4c; // L
  bytes[3] = 0x46; // F
  bytes[4] = elfClass;
  bytes[5] = 1; // little endian
  bytes[6] = 1; // EV_CURRENT
  bytes[7] = 0;
  const minimum = elfClass === 1 ? 52 : 64;
  const written = Math.max(minimum, 64);
  // e_type, e_machine (x86 / x86_64), e_version = 1
  bytes.writeUInt16LE(2, 16);
  bytes.writeUInt16LE(elfClass === 1 ? 3 : 62, 18);
  bytes.writeUInt32LE(1, 20);
  // e_ehsize lives at 40 for ELF32 and 52 for ELF64.
  bytes.writeUInt16LE(eEhsize, elfClass === 1 ? 40 : 52);
  expect(written).toBeLessThanOrEqual(totalBytes);
  return bytes;
};

describe('ELF fixed header size must match its class', () => {
  it('rejects an ELF32 header that declares a 64-byte fixed header', () => {
    // e_ehsize for ELFCLASS32 is exactly 52. A 100-byte image that declares
    // 64 currently passes the minimum-size check and is reported as a valid
    // ELF32 header with headerSize 64, which no ELF32 image can have.
    const result = readElfFixedHeader(elfHeader(1, 64, 100));

    expect(result.ok).toBe(false);
  });

  it('still accepts the canonical sizes for both classes', () => {
    const elf32 = readElfFixedHeader(elfHeader(1, 52, 100));
    const elf64 = readElfFixedHeader(elfHeader(2, 64, 128));

    expect(elf32.ok && elf32.value.headerSize).toBe(52);
    expect(elf32.ok && elf32.value.elfClass).toBe(32);
    expect(elf64.ok && elf64.value.headerSize).toBe(64);
    expect(elf64.ok && elf64.value.elfClass).toBe(64);
  });
});