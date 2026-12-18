import { describe, it, expect } from 'vitest';

import { processObservationSubject } from '../../../src/domain/process/processObservation.js';

describe('processObservationSubject process PID identity', () => {
  it('rejects a PID that is not a positive safe integer', () => {
    // The current guard is only `typeof value.pid === "number"`, so these
    // invalid observations still yield a "process:<pid>" subject identity.
    expect(processObservationSubject('process', { pid: 1.5 })).toBeNull();
    expect(processObservationSubject('process', { pid: -1 })).toBeNull();
    expect(processObservationSubject('process', { pid: Number.NaN })).toBeNull();
    expect(
      processObservationSubject('process', {
        pid: Number.MAX_SAFE_INTEGER + 1,
      }),
    ).toBeNull();
  });

  it('keeps a real positive PID and existing non-process subjects', () => {
    expect(processObservationSubject('process', { pid: 42 })).toBe('process:42');
    expect(processObservationSubject('filesystem', { name: 'step' })).toBe(
      'checkpoint:step',
    );
    expect(processObservationSubject('process', {})).toBeNull();
    expect(processObservationSubject('process', { pid: '42' })).toBeNull();
  });
});