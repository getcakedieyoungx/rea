import { describe, it, expect } from 'vitest';

import { validateExceptionRegionRanges } from '../../../src/dotnet/ManagedExceptionRegionValidation.js';
import type { ExceptionRegionParseResult } from '../../../src/dotnet/ManagedMemberInstructionDecoder.js';
import type { ManagedExceptionRegion } from '../../../src/dotnet/ManagedMemberInspectorCore.js';

const region: ManagedExceptionRegion = {
  flags: 0,
  try_offset: 0,
  try_length: 2,
  handler_offset: 2,
  handler_length: 6,
  filter_offset: null,
  catch_type: null,
} as unknown as ManagedExceptionRegion;

describe('validateExceptionRegionRanges preserves the parsed result on a malformed verdict', () => {
  it('keeps extra parsed fields when it replaces status and issue', () => {
    // Failing expectation today: the clause-issue branch constructs a brand-new
    // object `{ status, regions, issue }` instead of spreading `parsed`, so any
    // other field carried by the parsed result (e.g. an existing issue detail
    // or parse provenance) is silently dropped from the returned value.
    const parsed = {
      status: 'ok',
      regions: [{ ...region, handler_length: 100 }],
      deficit: 'retained-parse-detail',
    } as unknown as ExceptionRegionParseResult;

    const result = validateExceptionRegionRanges(parsed, 8, [0, 2, 8]);

    expect(result.status).toBe('malformed');
    expect(result.issue).toBeTruthy();
    expect((result as unknown as { deficit?: string }).deficit).toBe(
      'retained-parse-detail',
    );
  });

  it('still returns a well-formed parsed result unchanged', () => {
    const parsed = {
      status: 'ok',
      regions: [region],
    } as unknown as ExceptionRegionParseResult;

    expect(validateExceptionRegionRanges(parsed, 8, [0, 2, 8])).toBe(parsed);
  });
});