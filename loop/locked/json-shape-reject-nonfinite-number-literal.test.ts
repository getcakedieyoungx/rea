import { describe, it, expect } from 'vitest';

import { inferJsonShape } from '../../../src/domain/jsonShape.js';

describe('inferJsonShape non-finite number literals', () => {
  it('rejects a JSON payload whose numeric literal overflows to infinity', () => {
    // JSON.parse turns 1e999 into Infinity without complaint, so the current
    // implementation reports a value-free shape for a payload that is not a
    // bounded JSON value. The shared JSON admission (safeParseJson) refuses
    // such literals; shape inference must refuse them as well.
    expect(inferJsonShape('{"limit": 1e999}')).toBeNull();
    expect(inferJsonShape('[1, -1e999]')).toBeNull();
    expect(inferJsonShape('1e999')).toBeNull();
  });

  it('keeps inferring shapes for ordinary finite payloads', () => {
    const shape = inferJsonShape('{"a": [1, 2], "b": "x"}');
    expect(shape).not.toBeNull();
    if (shape === null) return;
    expect(shape.root_type).toBe('object');
    expect(shape.node_count).toBe(4);
    expect(shape.max_depth_observed).toBe(1);
    expect(shape.properties.map((p) => p.path)).toEqual([
      [{ kind: 'property', name: 'a' }, { kind: 'array-element' }],
      [{ kind: 'property', name: 'a' }],
      [{ kind: 'property', name: 'b' }],
    ]);
    expect(inferJsonShape('not json')).toBeNull();
  });
});