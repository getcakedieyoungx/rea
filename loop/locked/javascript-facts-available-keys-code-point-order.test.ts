import { describe, it, expect } from 'vitest';
import { projectJavaScriptFacts } from '../../../src/domain/analysisView/javascriptFactsView.js';

type NodeList = Parameters<typeof projectJavaScriptFacts>[0];

const facts = (properties: Record<string, unknown>, propertyKeys: string[] = []) => {
  const node = {
    node_id: 'jag_node_1',
    kind: 'javascript-module',
    identity: {},
    observations: [
      {
        observation_id: 'obs_1',
        source_map_reference: null,
        properties,
        evidence: { location: { available: false } },
      },
    ],
  };
  return projectJavaScriptFacts([node] as unknown as NodeList, {
    kind: 'javascript-facts',
    where: {},
    property_keys: propertyKeys,
    include_available_property_keys: true,
    offset: 0,
    limit: 10,
  });
};

describe('javascript facts available_property_keys ordering', () => {
  it('sorts property names by Unicode code point, not UTF-16 code unit', () => {
    // U+E000 (BMP, 0xE000) sorts before U+1F600 (astral, UTF-16 0xD83D 0xDE00)
    // in Unicode code point order, while default Array.sort places the
    // surrogate lead unit 0xD83D before 0xE000.
    const result = facts({ '\u{1F600}': 1, '\uE000': 2 });
    expect(result.rows[0]?.available_property_keys).toEqual([
      '\uE000',
      '\u{1F600}',
    ]);
  });

  it('keeps ordinary ASCII property names sorted', () => {
    const result = facts({ beta: 1, alpha: 2 });
    expect(result.rows[0]?.available_property_keys).toEqual(['alpha', 'beta']);
  });
});