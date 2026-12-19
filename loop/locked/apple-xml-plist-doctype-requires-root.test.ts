import { describe, it, expect } from 'vitest';

import {
  createXmlPlistSignatureProbe,
  hasXmlPlistSignature,
} from '../../../src/domain/apple/appleArchiveFormat.js';

const encode = (text: string): Uint8Array => new TextEncoder().encode(text);

describe('XML plist signature probe: DOCTYPE plist does not prove a plist root', () => {
  it('rejects a document that declares a plist DOCTYPE but has no <plist> root element', () => {
    // The probe currently returns "matched" as soon as it sees the valid
    // `<!DOCTYPE plist ...>` declaration, without scanning the prolog that
    // follows. A document whose root element is <other/> is not a plist.
    const doctypeOnly = encode(
      '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
    );
    expect(hasXmlPlistSignature(doctypeOnly)).toBe(false);
    expect(
      hasXmlPlistSignature(
        encode(
          '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><other></other>',
        ),
      ),
    ).toBe(false);
  });

  it('still matches a real plist document after its DOCTYPE and across chunks', () => {
    const document =
      '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict/></plist>\n';
    expect(hasXmlPlistSignature(encode(document))).toBe(true);

    const probe = createXmlPlistSignatureProbe();
    const bytes = encode(document);
    // Split every byte into its own chunk so token boundaries span writes.
    let state: string = 'pending';
    for (let index = 0; index < bytes.length && state === 'pending'; index += 1)
      state = probe.write(bytes.subarray(index, index + 1));
    expect(state).toBe('matched');
  });
});