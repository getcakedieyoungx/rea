import { describe, it, expect } from 'vitest';

import { parseFieldDiscovery } from '../../../src/captures/parseFieldDiscovery.js';

// A lone high surrogate is a valid JS string code unit; TShark field text must
// survive the retention boundary unchanged instead of being replaced.
const LONE_SURROGATE = '\uD800';

const fieldsInput = {
  kind: 'fields' as const,
  query: '',
  protocol: null,
  offset: 0,
};

describe('TShark field glossary retention', () => {
  it('preserves a lone surrogate in a field description', () => {
    const glossary = [
      'P\ttcp\tTCP',
      `F\tfoo.bar\tfoo.bar\tFT_STRING\ttcp\tBASE_DEC\t0x0\t${LONE_SURROGATE}blurb`,
    ].join('\n');

    const result = parseFieldDiscovery(glossary, fieldsInput);

    expect(result.records).toHaveLength(1);
    expect(result.records[0]?.description).toBe(`${LONE_SURROGATE}blurb`);
  });

  it('preserves a lone surrogate in a field name', () => {
    const glossary = `F\tfoo${LONE_SURROGATE}.bar\tfoo.bar\tFT_STRING\ttcp\tBASE_DEC\t0x0\tblurb`;

    const result = parseFieldDiscovery(glossary, fieldsInput);

    expect(result.records[0]?.name).toBe(`foo${LONE_SURROGATE}.bar`);
  });
});