import { describe, it, expect } from 'vitest';

import { identityProjection } from '../../../src/domain/functionComparisonNormalization.js';
import type { FunctionSnapshot } from '../../../src/domain/functionDossierEvidence.js';

// identityProjection only reads dossier.procedure.{name,signature,locals[].description},
// so a minimal structurally-shaped value is enough to exercise its projection.
const snapshotWithLocals = (descriptions: readonly string[]) =>
  ({
    dossier: {
      procedure: {
        name: 'f',
        signature: 'void f(void)',
        locals: descriptions.map((description) => ({ description })),
      },
    },
  }) as unknown as FunctionSnapshot;

describe('identityProjection: locals use canonical code-point ordering', () => {
  it('orders an astral local name after U+FFFD, not before it', () => {
    // U+FFFD (0xFFFD) is less than U+1D518 (astral, surrogate pair D835 DD18) by
    // code point; default UTF-16 sort compares 0xD835 < 0xFFFD and puts the
    // astral name first, disagreeing with the repo's compareUnicodeCodePoints.
    const projection = identityProjection(
      snapshotWithLocals(['\u{1D518}', '\uFFFD']),
    );
    expect(projection.locals).toEqual(['\uFFFD', '\u{1D518}']);
  });

  it('keeps ordinary ASCII locals sorted', () => {
    const projection = identityProjection(snapshotWithLocals(['b', 'a', 'C']));
    expect(projection.locals).toEqual(['C', 'a', 'b']);
  });
});