import { describe, expect, it } from 'vitest';

import { snapshotEnvironment } from '../../../src/process/snapshotEnvironment.js';

describe('Windows environment snapshot key folding', () => {
  it('keeps a name whose uppercase mapping expands instead of collapsing it onto an ASCII name', () => {
    // Windows compares variable names case-insensitively per UTF-16 code unit;
    // "straße" and "STRASSE" are different variables. Folding "ß" to "SS"
    // merges them, so one caller value is silently lost.
    const snapshot = snapshotEnvironment(
      { STRASSE: 'ascii-value', straße: 'german-value' },
      'win32',
    );

    expect(Object.keys(snapshot)).toHaveLength(2);
    expect(snapshot.STRASSE).toBe('ascii-value');
    expect(Object.values(snapshot).sort()).toEqual([
      'ascii-value',
      'german-value',
    ]);
  });

  it('does not let an expanding mapping overwrite the plain uppercase variable', () => {
    const snapshot = snapshotEnvironment(
      { straße: 'german-value', STRASSE: 'ascii-value' },
      'win32',
    );

    expect(snapshot.STRASSE).toBe('ascii-value');
    expect(Object.keys(snapshot)).toHaveLength(2);
  });
});