import { describe, it, expect } from 'vitest';
import { inspectPcapClient } from '../../../src/pcap/PcapConfiguration.js';

describe('inspectPcapClient version banner discovery', () => {
  it('finds the Wireshark banner when a diagnostic line precedes it', async () => {
    // tshark/capinfos may print a warning diagnostic before the version banner.
    // Current code only inspects the first non-empty line, so a preceding
    // diagnostic line makes parseVersion return null instead of the banner.
    const selection = {
      tshark: { command: 'tshark', source: 'path' as const },
      capinfos: { command: 'capinfos', source: 'path' as const },
    };
    const identity = await inspectPcapClient(selection, async (command) =>
      command === 'tshark'
        ? 'Running as user "root". This could be dangerous.\n\nTShark (Wireshark) 4.2.5 (Git commit abc)\n'
        : 'Capinfos (Wireshark) 4.2.5\n',
    );
    expect(identity.capinfosVersion).toBe('Capinfos (Wireshark) 4.2.5');
    expect(identity.tsharkVersion).toBe('TShark (Wireshark) 4.2.5 (Git commit abc)');
  });
});