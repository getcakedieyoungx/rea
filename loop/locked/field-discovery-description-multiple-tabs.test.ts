import { describe, it, expect } from 'vitest';

import { parseFieldDiscovery } from '../../../src/captures/parseFieldDiscovery.js';

// `tshark -G fields` emits one tab-separated record per field:
//   F/name/abbreviation/type/parent/base/mask/blurb
// The blurb is free-form registry text, so it may contain any number of tabs.
// Only the first seven tabs delimit columns; the eighth column has to absorb
// every remaining tab instead of the record being called malformed or the
// description being truncated at the first embedded tab.

const fieldRecord = (blurb: string): string =>
  [
    'F',
    'ip.proto',
    'IP Protocol',
    'FT_UINT8',
    'ip',
    'BASE_DEC',
    '0x0',
    blurb,
  ].join('\t');

describe('parseFieldDiscovery blurb column absorption', () => {
  it('keeps a description that contains several tabs instead of rejecting the record', () => {
    const text = `${fieldRecord('Protocol\t(see note)\tlegacy\tfield')}\n`;

    expect(() => parseFieldDiscovery(text, {
      kind: 'fields',
      protocol: null,
      query: '',
      offset: 0,
      limit: 50,
    })).not.toThrow();

    const [record] = parseFieldDiscovery(text, {
      kind: 'fields',
      protocol: null,
      query: '',
      offset: 0,
      limit: 50,
    }).records;

    expect(record?.kind).toBe('field');
    expect(record?.name).toBe('ip.proto');
    expect(record?.parent_protocol).toBe('ip');
    expect(record?.description).toBe('Protocol\t(see note)\tlegacy\tfield');
  });

  it('still rejects a record that is genuinely short of the eight columns', () => {
    const shortRecord = ['F', 'ip.proto', 'IP Protocol', 'FT_UINT8', 'ip', 'BASE_DEC'].join('\t');

    expect(() =>
      parseFieldDiscovery(`${shortRecord}\n`, {
        kind: 'fields',
        protocol: null,
        query: '',
        offset: 0,
        limit: 50,
      }),
    ).toThrow(/Malformed TShark field glossary record/);
  });
});