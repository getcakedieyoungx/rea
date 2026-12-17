import { describe, it, expect } from 'vitest';
import { parseDosMzHeader } from '../../../src/domain/dosMz.js';

const mz = (): Buffer => {
  const bytes = Buffer.alloc(512);
  bytes.write('MZ', 0, 'ascii');
  bytes.writeUInt16LE(0, 2); // e_cblp: full page spelled 0
  bytes.writeUInt16LE(1, 4); // e_cp: one 512-byte page
  bytes.writeUInt16LE(2, 8); // e_cparhdr: 2 * 16 = 32 byte header
  bytes.writeUInt16LE(28, 24); // e_lfarlc: relocation table at 28
  bytes.writeUInt32LE(0, 60); // e_lfanew: no Windows new header
  return bytes;
};

describe('DOS MZ relocation segment:offset wrap', () => {
  it('accepts a wrapped relocation FFF0:0100 as the first load-module byte', () => {
    const bytes = mz();
    bytes.writeUInt16LE(1, 6); // e_crlc: one relocation record
    bytes.writeUInt16LE(0x0020, 20); // e_ip: entry inside module
    bytes.writeUInt16LE(0x0000, 22); // e_cs
    bytes.writeUInt16LE(0x0100, 28); // relocation offset
    bytes.writeUInt16LE(0xfff0, 30); // relocation segment

    // 0xFFF0 * 16 + 0x0100 = 0x100000, which wraps to module offset 0.
    // Current code compares the unmasked 0x100000 against moduleBytes (480)
    // and returns { ok: false, error: 'DOS MZ relocation 0 points outside its
    // load module' }.
    expect(parseDosMzHeader(bytes)).toMatchObject({
      ok: true,
      value: { relocationCount: 1 },
    });
  });

  it('still rejects a relocation that lies outside the module without wrapping', () => {
    const bytes = mz();
    bytes.writeUInt16LE(1, 6);
    bytes.writeUInt16LE(0x0020, 20);
    bytes.writeUInt16LE(0x0000, 22);
    bytes.writeUInt16LE(0x0300, 28); // 0x300 = 768 > 480 byte module
    bytes.writeUInt16LE(0x0000, 30);

    expect(parseDosMzHeader(bytes)).toEqual({
      ok: false,
      error: 'DOS MZ relocation 0 points outside its load module',
    });
  });
});