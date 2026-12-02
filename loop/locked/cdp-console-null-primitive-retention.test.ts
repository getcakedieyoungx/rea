import { describe, it, expect } from 'vitest';
import { consolePrimitive } from '../../../src/browser/CdpCaptureEventHelpers.js';

describe('CdpCaptureEventHelpers.consolePrimitive null arguments', () => {
  it('retains the protocol null sentinel instead of dropping the console argument', () => {
    // CDP delivers a JS `null` console argument as type "object" with subtype "null".
    expect(consolePrimitive({ type: 'object', subtype: 'null', value: null })).toEqual({
      type: 'object',
      text: 'null',
    });
  });

  it('still rejects unexpanded remote objects that carry no null sentinel', () => {
    expect(consolePrimitive({ type: 'object', className: 'Object' })).toBeUndefined();
    expect(consolePrimitive({ type: 'object', subtype: 'array' })).toBeUndefined();
  });
});
