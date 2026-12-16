import { describe, it, expect } from 'vitest';

import { mcpProgressReporter } from '../../../src/server/mcpProgress.js';

type Notification = {
  readonly method: string;
  readonly params: {
    readonly progressToken: string | number;
    readonly progress: number;
    readonly message: string;
  };
};

const contextWith = () => {
  const notifications: Notification[] = [];
  const context = {
    mcpReq: {
      _meta: { progressToken: 'token-1' },
      notify: async (message: Notification): Promise<void> => {
        notifications.push(message);
      },
    },
  };
  return { context, notifications };
};

describe('mcpProgressReporter uses emitted sequence, not local phase counts', () => {
  it('does not throw when a child operation reports a lower completed count', async () => {
    const { context, notifications } = contextWith();
    const reporter = mcpProgressReporter(
      context as unknown as Parameters<typeof mcpProgressReporter>[0],
    );

    await reporter.report({
      phase: 'workflow',
      completed: 2,
      total: 5,
      message: 'parent step done',
      terminal: true,
    });

    // A provider child operation completes before the enclosing workflow does,
    // so its own local counter starts again at a lower value. The MCP reporter
    // currently forwards this into createProgressReporter's monotonic check and
    // throws "Progress cannot move backwards".
    await expect(
      reporter.report({
        phase: 'child',
        completed: 1,
        total: 2,
        message: 'child step done',
        terminal: true,
      }),
    ).resolves.toBeUndefined();

    expect(notifications).toHaveLength(2);
    expect(notifications[0]?.params.progress).toBe(1);
    expect(notifications[1]?.params.progress).toBe(2);
    expect(notifications[1]?.params.progressToken).toBe('token-1');
  });
});