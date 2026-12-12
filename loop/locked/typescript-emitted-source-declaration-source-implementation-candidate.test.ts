import { describe, it, expect } from 'vitest';
import { typescriptEmittedSourceCandidates } from '../../../src/application/TypeScriptEmittedSourceCandidates.js';

describe('TypeScript emitted-source candidates for declaration sources', () => {
  it('does not offer implementation candidates when the source is a declaration file', () => {
    const candidates = typescriptEmittedSourceCandidates('lib/types.d.ts', 'lib/types.js');

    expect(candidates.map((candidate) => candidate.path)).not.toContain('lib/types.ts');
    expect(candidates.some((candidate) => candidate.kind === 'implementation')).toBe(false);
    expect(candidates).toEqual([{ path: 'lib/types.d.ts', kind: 'declaration' }]);
  });

  it('still offers implementation and declaration candidates for an implementation source', () => {
    const candidates = typescriptEmittedSourceCandidates('lib/types.ts', 'lib/types.js');

    expect(candidates).toEqual([
      { path: 'lib/types.ts', kind: 'implementation' },
      { path: 'lib/types.tsx', kind: 'implementation' },
      { path: 'lib/types.d.ts', kind: 'declaration' },
    ]);
  });
});