import { describe, it, expect } from 'vitest';

import { parseFieldDiscovery } from '../../../src/captures/parseFieldDiscovery.js';
import type { InspectPacketFieldsInput } from '../../../src/domain/captures/packetFields.js';

// `tshark -G fields` emits fixed tab-separated columns:
//   F/name/abbreviation/type/parent/base/mask/blurb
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

const pageOf = (
  overrides: Partial<InspectPacketFieldsInput>,
): InspectPacketFieldsInput => ({
  kind: 'fields',
  protocol: null,
  query: '',
  offset: 0,
  limit: 50,
  ...overrides,
});

const glossary = `${fieldRecord('Internet Protocol version')}\n${fieldRecord(
  'Protocol number',
)}\n`;

describe('parseFieldDiscovery page window validation', () => {
  it('rejects a negative offset instead of reporting matches that were never skipped', () => {
    // Today the parse succeeds: both records are returned while
    // output_window.has_more is `true` (2 - (-5) = 7 > 2), so the window
    // claims five skipped matches that do not exist.
    expect(() =>
      parseFieldDiscovery(glossary, pageOf({ offset: -5 })),
    ).toThrow(/offset/i);

    expect(() =>
      parseFieldDiscovery(glossary, pageOf({ offset: 0.5 })),
    ).toThrow(/offset/i);
  });

  it('rejects a negative limit instead of returning an empty page that claims more remain', () => {
    // Today `records.length >= input.limit` (0 >= -1) is always true, so the
    // page is empty and output_window.has_more is still `true` even though
    // the glossary matched two records.
    expect(() =>
      parseFieldDiscovery(glossary, pageOf({ limit: -1 })),
    ).toThrow(/limit/i);
  });
});