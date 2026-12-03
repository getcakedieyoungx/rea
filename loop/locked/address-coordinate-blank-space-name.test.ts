import { describe, it, expect } from 'vitest';

import { addressCoordinate } from '../../../src/domain/native/addressCoordinate.js';

describe('addressCoordinate address-space names', () => {
  it('refuses a blank address space instead of naming a space with whitespace', () => {
    // A canonical coordinate's address space is a name. The parser only rejects
    // an *empty* space (separator at index 0), so a space made only of
    // whitespace is returned as a space name today: ' :0x10' currently yields
    // { space: ' ', offset: 16n } and '\t:0x10' yields { space: '\t', ... },
    // which invents two distinct coordinates for the same unknown location.
    expect(addressCoordinate(' :0x10')).toBeNull();
    expect(addressCoordinate('\t:0x10')).toBeNull();
    expect(addressCoordinate('   :0xff')).toBeNull();
  });

  it('keeps named spaces and bare offsets unchanged', () => {
    expect(addressCoordinate('ram:0x10')).toEqual({ space: 'ram', offset: 16n });
    expect(addressCoordinate('module!main:0x20')).toEqual({
      space: 'module!main',
      offset: 32n,
    });
    expect(addressCoordinate('0x10')).toEqual({ space: null, offset: 16n });
  });
});