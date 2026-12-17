import { describe, it, expect } from 'vitest';

import { parseManagedInspectionEvidence } from '../../../src/domain/managed/managedInspectionEvidence.js';
import { z } from 'zod';

const schema = z.object({
  artifact: z.object({ sha256: z.string() }),
  identity_scope: z.object({
    requires_artifact_sha256: z.string(),
    requires_mvid: z.string().nullable(),
  }),
  module: z.object({ mvid: z.string().nullable() }).nullable().optional(),
});

const sha256 = 'a'.repeat(64);
const mvid = '00112233-4455-4677-8899-aabbccddeeff';

const evidence = (requiresMvid: string | null, moduleMvid: string | null) => ({
  evidence_id: 'ev_' + '0'.repeat(64),
  operation: 'inspect_managed_members',
  subject: { digest: { sha256 } },
  parameters: {},
  normalized_result: {
    artifact: { sha256 },
    identity_scope: {
      requires_artifact_sha256: sha256,
      requires_mvid: requiresMvid,
    },
    module: { mvid: moduleMvid },
  },
  authority: 'shipped-artifact',
  confidence: 'observed',
  limitations: [],
  evidence_links: [],
  relationship_coverage: null,
});

describe('parseManagedInspectionEvidence MVID scope', () => {
  it('accepts null requires_mvid even when module MVID is present', () => {
    // Fails today: scopedMvid?.toLowerCase() === moduleMvid?.toLowerCase()
    // rejects null vs "0011...", because String(null) !== mvid.
    expect(() =>
      parseManagedInspectionEvidence(
        evidence(null, mvid),
        'inspect_managed_members',
        schema,
      ),
    ).not.toThrow();
  });

  it('rejects a present requires_mvid that differs from module MVID', () => {
    expect(() =>
      parseManagedInspectionEvidence(
        evidence(mvid, 'ffffffff-ffff-ffff-ffff-ffffffffffff'),
        'inspect_managed_members',
        schema,
      ),
    ).toThrow();
  });
});