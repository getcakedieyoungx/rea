import { describe, it, expect } from 'vitest';

import { descendantsOf } from '../../../src/process/ProcessOwnershipProcessTree.js';

// ProcessTableEntry: pid, parentPid, processGroupId, state, command.
const entry = (
  pid: number,
  parentPid: number,
  state: string,
): Parameters<typeof descendantsOf>[1][number] =>
  ({ pid, parentPid, processGroupId: pid, state, command: `p${pid}` }) as never;

describe('descendantsOf reaped process-table rows', () => {
  it('does not return a zombie descendant as a live owned-tree member', () => {
    // 100 (root) -> 200 (sleeping) -> 300 (reaped, state "Z").
    // 300 has already exited and its pid may be reused; the module's sibling
    // liveProcesses() treats a "Z" row as not live, but descendantsOf() still
    // walks it in through 200, so the owned tree reports a reaped pid.
    const processes = [
      entry(100, 1, 'S'),
      entry(200, 100, 'S'),
      entry(300, 200, 'Z'),
    ];

    expect(descendantsOf([100], processes).map(({ pid }) => pid)).toEqual([200]);
  });

  it('still returns every live descendant in breadth-first order', () => {
    const processes = [
      entry(100, 1, 'S'),
      entry(200, 100, 'S'),
      entry(300, 100, 'R'),
      entry(400, 200, 'S'),
      entry(500, 300, 'Z'),
    ];

    expect(descendantsOf([100], processes).map(({ pid }) => pid)).toEqual([
      200, 300, 400,
    ]);
  });
});