import { describe, it, expect } from 'vitest';

import {
  parseAppleAssetCatalogRecords,
  projectAppleAssetCatalogPage,
} from '../../../src/domain/apple/appleAssetCatalog.js';

const targetSha256 = 'c'.repeat(64);

describe('compiled Apple asset catalog projection', () => {
  it('does not report truncation when the inventory holds no records', () => {
    const catalogs = [
      {
        path: 'Assets.car',
        sha256: 'a'.repeat(64),
        records: parseAppleAssetCatalogRecords([]),
      },
    ];

    // No record is skipped here: the single catalog entry is empty and the
    // total inventory is zero, so any offset still omits nothing.
    for (const offset of [1, 5]) {
      const page = projectAppleAssetCatalogPage({
        targetSha256,
        catalogs,
        offset,
        limit: 1,
      });
      expect({
        offset,
        total_records: page.total_records,
        records: page.records.length,
        next_offset: page.next_offset,
        truncated: page.truncated,
      }).toEqual({
        offset,
        total_records: 0,
        records: 0,
        next_offset: null,
        truncated: false,
      });
    }
  });
});