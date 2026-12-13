import { describe, expect, it } from 'vitest';

import { presentInputJsonSchema } from '../../../src/contracts/inputSchemaPresentation.js';

const record = (value: unknown): Record<string, unknown> => {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    throw new Error('expected a schema object');
  return value as Record<string, unknown>;
};

const describeProperty = (property: string): string | undefined =>
  `guidance:${property}`;

describe('contentSchema is traversed as a subschema', () => {
  it('describes a property nested under contentSchema', () => {
    const canonical: Record<string, unknown> = {
      type: 'object',
      properties: {
        payload: {
          type: 'string',
          contentSchema: {
            type: 'object',
            properties: { nested: { type: 'string' } },
          },
        },
      },
    };

    const advertised = presentInputJsonSchema(canonical, describeProperty);
    const payload = record(record(advertised.properties).payload);
    const contentSchema = record(payload.contentSchema);
    const nested = record(record(contentSchema.properties).nested);

    // contentSchema is an opaque value today, so the nested property keeps no
    // caller guidance; it must be described like any other subschema child.
    expect(nested.description).toBe('guidance:nested');
  });

  it('describes properties nested several levels under contentSchema', () => {
    const canonical: Record<string, unknown> = {
      type: 'object',
      properties: {
        envelope: {
          type: 'string',
          contentSchema: {
            type: 'object',
            properties: {
              outer: {
                type: 'object',
                properties: { inner: { type: 'string' } },
              },
            },
          },
        },
      },
    };

    const advertised = presentInputJsonSchema(canonical, describeProperty);
    const envelope = record(record(advertised.properties).envelope);
    const contentSchema = record(envelope.contentSchema);
    const outer = record(record(contentSchema.properties).outer);
    const inner = record(record(outer.properties).inner);

    expect(outer.description).toBe('guidance:outer');
    expect(inner.description).toBe('guidance:inner');
  });
});