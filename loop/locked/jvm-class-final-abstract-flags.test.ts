import { describe, it, expect } from 'vitest';
import { isJvmClassFile } from '../../../src/domain/apple/jvmClassFile.js';

const classFile = (accessFlags: number): Uint8Array => {
  const header = Buffer.alloc(10);
  header.writeUInt32BE(0xcafebabe, 0);
  header.writeUInt16BE(52, 6); // Java 8, minor version zero.
  header.writeUInt16BE(5, 8); // Four constant-pool entries.
  const body = Buffer.alloc(14);
  body.writeUInt16BE(accessFlags, 0);
  body.writeUInt16BE(2, 2); // this_class: C
  body.writeUInt16BE(4, 4); // super_class: java/lang/Object
  // No interfaces, fields, methods or attributes.
  return Buffer.concat([
    header,
    Buffer.from([1, 0, 1, 67]), // #1 CONSTANT_Utf8: C
    Buffer.from([7, 0, 1]), // #2 CONSTANT_Class: #1
    Buffer.from([1, 0, 16]),
    Buffer.from('java/lang/Object', 'utf8'), // #3 CONSTANT_Utf8
    Buffer.from([7, 0, 3]), // #4 CONSTANT_Class: #3
    body,
  ]);
};

describe('JVM class access flags', () => {
  it('rejects ACC_FINAL and ACC_ABSTRACT together as required by JVMS 4.1', () => {
    expect(isJvmClassFile(classFile(0x0021 | 0x0010 | 0x0400))).toBe(false);
  });

  it('accepts ordinary, final-only and abstract-only classes', () => {
    expect(isJvmClassFile(classFile(0x0021))).toBe(true);
    expect(isJvmClassFile(classFile(0x0021 | 0x0010))).toBe(true);
    expect(isJvmClassFile(classFile(0x0021 | 0x0400))).toBe(true);
  });
});
