import { describe, it, expect } from 'vitest';

import { isJvmClassFile } from '../../../src/domain/apple/jvmClassFile.js';

const u2 = (value: number): number[] => [(value >> 8) & 0xff, value & 0xff];

const utf8 = (text: string): number[] => {
  const bytes = [...Buffer.from(text, 'utf8')];
  return [1, ...u2(bytes.length), ...bytes];
};

// Constant pool for a minimal Java 8 class file:
//   #1 Utf8 "A", #2 Class #1, #3 Utf8 "m", #4 Utf8 "()V",
//   #5 NameAndType #3,#4, #6 Methodref/InterfaceMethodref #2.#5,
//   #7 MethodHandle (handleKind, #6)
const classFileWithMethodHandle = (
  handleKind: number,
  referenceTag: 10 | 11,
): Uint8Array => {
  const pool: number[] = [
    ...utf8('A'),
    7,
    ...u2(1),
    ...utf8('m'),
    ...utf8('()V'),
    12,
    ...u2(3),
    ...u2(4),
    referenceTag,
    ...u2(2),
    ...u2(5),
    15,
    handleKind,
    ...u2(6),
  ];
  return Uint8Array.from([
    0xca,
    0xfe,
    0xba,
    0xbe,
    ...u2(0),
    ...u2(52),
    ...u2(8),
    ...pool,
    ...u2(0x0021),
    ...u2(2),
    ...u2(0),
    ...u2(0),
    ...u2(0),
    ...u2(0),
    ...u2(0),
  ]);
};

describe('JVM class-file MethodHandle kind validation', () => {
  it('accepts REF_newInvokeSpecial only against a Methodref', () => {
    expect(isJvmClassFile(classFileWithMethodHandle(7, 10))).toBe(true);
  });

  it('rejects REF_newInvokeSpecial against an InterfaceMethodref while admitting REF_invokeStatic', () => {
    expect(isJvmClassFile(classFileWithMethodHandle(7, 11))).toBe(false);
    expect(isJvmClassFile(classFileWithMethodHandle(6, 11))).toBe(true);
  });
});