import { describe, it, expect } from 'vitest';

import {
  CAPINFOS_COMMAND_ENV,
  TSHARK_COMMAND_ENV,
  resolvePcapTools,
} from '../../../src/pcap/PcapConfiguration.js';

describe('PCAP tool selection normalizes surrounding whitespace', () => {
  it('uses the trimmed absolute path instead of a line terminator', () => {
    // A value pasted from a shell or env file carries a trailing space and CRLF.
    // It is still "absolute" by its first character, so today the untrimmed
    // string is returned verbatim and names a file that cannot exist.
    const selection = resolvePcapTools({
      [TSHARK_COMMAND_ENV]: '/usr/local/bin/tshark \r\n',
      [CAPINFOS_COMMAND_ENV]: '/usr/local/bin/capinfos\n',
    });

    expect(selection.tshark).toEqual({
      command: '/usr/local/bin/tshark',
      source: 'environment',
    });
    expect(selection.capinfos).toEqual({
      command: '/usr/local/bin/capinfos',
      source: 'environment',
    });
  });

  it('keeps blank values falling back to PATH resolution', () => {
    expect(
      resolvePcapTools({
        [TSHARK_COMMAND_ENV]: '  \n',
        [CAPINFOS_COMMAND_ENV]: '',
      }),
    ).toEqual({
      tshark: { command: 'tshark', source: 'path' },
      capinfos: { command: 'capinfos', source: 'path' },
    });
    expect(resolvePcapTools({})).toEqual({
      tshark: { command: 'tshark', source: 'path' },
      capinfos: { command: 'capinfos', source: 'path' },
    });
  });
});