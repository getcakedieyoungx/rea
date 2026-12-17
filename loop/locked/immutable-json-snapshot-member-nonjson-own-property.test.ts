import { describe, it, expect } from 'vitest';
import {
  freezeJsonSnapshot,
  immutableJsonSnapshotMember,
} from '../../../src/domain/immutableJson.js';

describe('immutable JSON snapshot member borrowing', () => {
  it('does not expose an array length as a JSON member', () => {
    const snapshot = freezeJsonSnapshot([1, 2, 3]);

    // Currently returns 3 because "length" is an own value property of the
    // frozen array, even though it is not an element of the JSON value.
    expect(immutableJsonSnapshotMember(snapshot, 'length')).toBeUndefined();
    // Real elements remain borrowable.
    expect(immutableJsonSnapshotMember(snapshot, '0')).toBe(1);
  });

  it('does not expose a non-enumerable own property as a JSON member', () => {
    const value: Record<string, unknown> = { visible: 1 };
    Object.defineProperty(value, 'hidden', {
      value: 2,
      enumerable: false,
      writable: true,
      configurable: true,
    });
    const snapshot = freezeJsonSnapshot(value as never);

    // Currently returns 2: a non-enumerable own property is not part of the
    // sealed JSON snapshot and was never a borrowable member.
    expect(immutableJsonSnapshotMember(snapshot, 'hidden')).toBeUndefined();
    expect(immutableJsonSnapshotMember(snapshot, 'visible')).toBe(1);
  });
});