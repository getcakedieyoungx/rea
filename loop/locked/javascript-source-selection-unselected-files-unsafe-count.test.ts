import { describe, it, expect } from 'vitest';

import { javaScriptSourceSelectionSchema } from '../../../src/domain/javascript/javascriptSourceSelection.js';

describe('javascriptSourceSelectionSchema: unselected_files is an exact file count', () => {
  it('rejects an unselected file count that no number can add exactly', () => {
    // `unselected_files` counts inventoried files the caller did not select, so
    // a consumer recovers the inventory size as
    // `requested_paths.length + unselected_files`. The field is declared as
    // `z.number().int().min(0)`, and `int()` only asks `Number.isInteger`,
    // which is true for 2 ** 53 (MAX_SAFE_INTEGER + 1). At that magnitude
    // `count + 1 === count`, so the reported total silently stops tracking the
    // inventory. The count must be bounded by MAX_SAFE_INTEGER.
    expect(
      javaScriptSourceSelectionSchema.safeParse({
        requested_paths: ['src/index.ts'],
        unselected_files: 2 ** 53,
      }).success,
    ).toBe(false);
  });

  it('still accepts counts that are exactly representable', () => {
    const selection = javaScriptSourceSelectionSchema.parse({
      requested_paths: ['src/index.ts', 'src/app.ts'],
      unselected_files: 0,
    });

    expect(selection.requested_paths).toEqual(['src/index.ts', 'src/app.ts']);
    expect(selection.unselected_files).toBe(0);
    expect(
      javaScriptSourceSelectionSchema.safeParse({
        requested_paths: ['src/index.ts'],
        unselected_files: -1,
      }).success,
    ).toBe(false);
  });
});