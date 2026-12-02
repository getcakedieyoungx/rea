import { describe, it, expect } from 'vitest';

import { commitBrowserScenarioNormalization } from '../../../src/domain/browserScenarioNormalization.js';

const rule = (ruleId: string, match: string, replacement: string) => ({
  rule_id: ruleId,
  match,
  replacement,
  artifacts: ['screenshot'],
});

describe('commitBrowserScenarioNormalization rule_id collisions', () => {
  it('commits the same rule multiset to one digest regardless of caller order', () => {
    // Two distinct rules that happen to share a rule_id: the multiset of rules
    // is identical in both commits, only the caller's array order differs.
    const first = rule('rewrite-origin', 'https://a.test', 'https://b.test');
    const second = rule('rewrite-origin', 'https://c.test', 'https://d.test');
    const forward = commitBrowserScenarioNormalization({
      rules: [first, second],
    });
    const reversed = commitBrowserScenarioNormalization({
      rules: [second, first],
    });
    // FAILS today: sorting only on rule_id leaves equal ids in caller order
    // (stable sort), so the committed sha256 is not canonical.
    expect(reversed.sha256).toBe(forward.sha256);
    expect(reversed.rules).toEqual(forward.rules);
  });

  it('still keeps distinct rule ids order independent', () => {
    const alpha = rule('aaa-rewrite', 'x', 'y');
    const beta = rule('bbb-rewrite', 'x', 'y');
    expect(commitBrowserScenarioNormalization({ rules: [beta, alpha] }).sha256).toBe(
      commitBrowserScenarioNormalization({ rules: [alpha, beta] }).sha256,
    );
  });
});