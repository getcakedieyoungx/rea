import { describe, it, expect } from 'vitest';

import type { AnalysisOperation } from '../../../src/application/AnalysisProvider.js';
import { resolveProcedureAddress } from '../../../src/application/ProcedureAddressResolution.js';
import type { AnalysisError } from '../../../src/domain/analysisErrorBase.js';
import type { JsonValue } from '../../../src/domain/jsonValue.js';
import { ok, type Result } from '../../../src/domain/result.js';

type AnalysisCall = (
  operation: AnalysisOperation,
  parameters: Readonly<Record<string, JsonValue>>,
  signal?: AbortSignal,
) => Promise<Result<JsonValue, AnalysisError>>;

const callReturning =
  (value: JsonValue): AnalysisCall =>
  async () =>
    ok(value);

describe('provider procedure address resolution rejects a value with no address content', () => {
  it('rejects a whitespace-only provider address', async () => {
    // `result.value.length > 0` accepts "   ": the length is nonzero but the
    // value names no procedure. Fails today: the result is ok("   ").
    const blank = await resolveProcedureAddress(callReturning('   '), 'main');
    expect(blank.ok).toBe(false);

    const newline = await resolveProcedureAddress(callReturning('\n\t '), 'main');
    expect(newline.ok).toBe(false);
  });

  it('keeps an observed address that has content', async () => {
    const observed = await resolveProcedureAddress(
      callReturning('0x100000f20'),
      'main',
    );
    expect(observed.ok ? observed.value : undefined).toBe('0x100000f20');
  });
});