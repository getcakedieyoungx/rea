import { describe, it, expect } from 'vitest';

import { scopeDoctorChecks } from '../../../src/application/DoctorScope.js';

/**
 * A requested provider is a required readiness boundary: `rea doctor` must
 * report it verified. When the provider is marked available but the check
 * list carries no provider-specific row for it (for example `hopper` on a
 * host that emitted no `host` row), the selection is empty and
 * `[].every(ok)` is vacuously true, so the scope is reported healthy with
 * nothing actually verified. An empty selection must be treated as missing
 * evidence and produce a failing check, exactly as an unavailable provider
 * already does.
 */
describe('doctor scope requested provider coverage', () => {
  it('reports an available provider with no selected rows as unhealthy', () => {
    const result = scopeDoctorChecks({
      checks: [
        {
          name: 'node',
          ok: true,
          classification: 'healthy' as const,
          detail: 'v22.0.0',
        },
      ],
      registrations: [],
      skillState: 'aligned',
      providers: {
        hopperAvailable: true,
        hopperConfigured: true,
        providerInspections: [],
      },
      scope: {
        mode: 'explicit',
        clients: [],
        providers: ['hopper'],
        skill: false,
        target: null,
      },
    });

    // Nothing about hopper was examined, so the scope cannot be healthy and
    // must surface a failing check instead of an empty pass.
    expect(result.healthy).toBe(false);
    expect(result.scopeChecks.some(({ ok }) => !ok)).toBe(true);
  });
});