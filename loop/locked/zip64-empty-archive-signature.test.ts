import { describe, it, expect } from 'vitest';

import { hasZipSignature } from '../../../src/domain/zipPackageFormat.js';

/**
 * A ZIP archive with no entries, written in ZIP64 form, consists only of:
 *   ZIP64 end-of-central-directory record  (PK\x06\x06) — 56 bytes
 *   ZIP64 end-of-central-directory locator (PK\x06\x07) — 20 bytes
 *   end-of-central-directory record        (PK\x05\x06) — 22 bytes
 * so its first four bytes are PK\x06\x06, not a local file header.
 */
const zip64EmptyArchive = (): Uint8Array => {
  const endOfCentralDirectory = Buffer.alloc(56);
  endOfCentralDirectory.write('PK\x06\x06', 0, 'latin1');
  endOfCentralDirectory.writeBigUInt64LE(44n, 4); // size of the remaining record
  endOfCentralDirectory.writeUInt16LE(45, 12); // version made by
  endOfCentralDirectory.writeUInt16LE(45, 14); // version needed to extract
  endOfCentralDirectory.writeBigUInt64LE(0n, 24); // entries on this disk
  endOfCentralDirectory.writeBigUInt64LE(0n, 32); // entries in total
  endOfCentralDirectory.writeBigUInt64LE(0n, 40); // central directory size
  endOfCentralDirectory.writeBigUInt64LE(0n, 48); // central directory offset

  const locator = Buffer.alloc(20);
  locator.write('PK\x06\x07', 0, 'latin1');
  locator.writeBigUInt64LE(0n, 8); // offset of the ZIP64 EOCD record
  locator.writeUInt32LE(1, 16); // total number of disks

  const endRecord = Buffer.alloc(22);
  endRecord.write('PK\x05\x06', 0, 'latin1');

  return new Uint8Array(
    Buffer.concat([endOfCentralDirectory, locator, endRecord]),
  );
};

describe('hasZipSignature recognizes a ZIP64 empty archive', () => {
  it('accepts the PK\\x06\\x06 record that opens a ZIP64 archive', () => {
    const archive = zip64EmptyArchive();

    expect(archive.subarray(0, 4)).toEqual(Uint8Array.of(0x50, 0x4b, 0x06, 0x06));

    // Failing expectation today: hasZipSignature only matches 03 04, 05 06 and
    // 07 08, so a valid ZIP64 archive is reported as carrying no ZIP signature.
    expect(hasZipSignature(archive)).toBe(true);
  });

  it('keeps the already recognized markers and still refuses a central-directory start', () => {
    expect(hasZipSignature(Uint8Array.of(0x50, 0x4b, 0x03, 0x04))).toBe(true);
    expect(hasZipSignature(Uint8Array.of(0x50, 0x4b, 0x05, 0x06))).toBe(true);
    expect(hasZipSignature(Uint8Array.of(0x50, 0x4b, 0x07, 0x08))).toBe(true);

    // A bare central-directory header never opens an archive by itself.
    expect(hasZipSignature(Uint8Array.of(0x50, 0x4b, 0x01, 0x02))).toBe(false);
    expect(hasZipSignature(Uint8Array.of(0x50, 0x4b))).toBe(false);
  });
});