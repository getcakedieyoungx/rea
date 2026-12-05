import { describe, it, expect } from 'vitest';
import {
  decodeEvmBytecodeCarrier,
  EvmCarrierFailure,
} from '../../../src/evm/EvmBytecodeCarrier.js';

const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);

describe('EVM hex carrier tolerates a UTF-8 byte order mark', () => {
  it('decodes a BOM-prefixed 0x hex carrier instead of rejecting it', () => {
    // The decoder keeps the BOM (ignoreBOM: true) and only strips ASCII
    // whitespace, so the leading U+FEFF survives both the trim and the
    // `^0x` strip and the pair check rejects the whole carrier.
    const bytes = utf8('\uFEFF0x00ff10');

    let decoded: Uint8Array | undefined;
    expect(() => {
      decoded = decodeEvmBytecodeCarrier(bytes, 'hex');
    }).not.toThrow(EvmCarrierFailure);
    expect(decoded === undefined ? null : [...decoded]).toEqual([0x00, 0xff, 0x10]);
  });

  it('still decodes the same carrier without a BOM', () => {
    expect([...decodeEvmBytecodeCarrier(utf8('  0x00ff10  '), 'hex')]).toEqual([
      0x00, 0xff, 0x10,
    ]);
  });
});