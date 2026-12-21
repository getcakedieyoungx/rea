import { describe, it, expect } from 'vitest';

import {
  computeRowSize,
  type RowSizeContext,
} from '../../../src/dotnet/ManagedMetadataRowSizes.js';

describe('Metadata MethodImpl row size', () => {
  it('counts the Class index in addition to MethodBody and MethodDeclaration', () => {
    // Context chosen so the Class index is 4 bytes whether fixed as
    // tableSize(2) or codedSize("TypeDefOrRef"), and each MethodDefOrRef
    // coded index is 2 bytes: 4 + 2 + 2 = 10.
    const context: RowSizeContext = {
      tableSize: () => 4,
      codedSize: (name) => (name === 'MethodDefOrRef' ? 2 : 4),
      stringSize: 2,
      guidSize: 2,
      blobSize: 2,
    };
    // Currently the MethodImpl factory returns codedSize("MethodDefOrRef") * 2
    // === 4, dropping the Class column entirely.
    expect(computeRowSize(25, context)).toBe(10);
  });

  it('still sizes neighbour rows consistently', () => {
    const context: RowSizeContext = {
      tableSize: () => 4,
      codedSize: (name) => (name === 'MethodDefOrRef' ? 2 : 4),
      stringSize: 2,
      guidSize: 2,
      blobSize: 2,
    };
    // MethodSemantics (24): flags 2 + MethodDef 4 + HasSemantics 4
    expect(computeRowSize(24, context)).toBe(10);
    // MethodSpec (43): MethodDefOrRef coded 2 + blob 2
    expect(computeRowSize(43, context)).toBe(4);
  });
});