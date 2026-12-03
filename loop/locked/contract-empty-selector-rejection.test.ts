import { describe, it, expect } from 'vitest';

import {
  address,
  optionalAddress,
  procedure,
} from '../../../src/contracts/toolContractHelpers.js';

describe('tool contract selector schemas', () => {
  it('rejects an empty address selector instead of admitting it', () => {
    expect(address.safeParse('').success).toBe(false);
  });

  it('rejects an empty procedure selector and still omits an absent address', () => {
    expect(procedure.safeParse('').success).toBe(false);
    expect(optionalAddress.safeParse(undefined).success).toBe(true);
  });
});
