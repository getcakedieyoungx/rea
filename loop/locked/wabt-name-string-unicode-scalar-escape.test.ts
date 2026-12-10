import { describe, expect, it } from "vitest";

import { watString } from "../../../src/wasm/WabtString.js";

/**
 * WAT string escapes (spec §6.3.3) include the unicode scalar escape
 * `\u{HHHH}` besides the byte `\hh` and character (`\n`, `\t`, `\r`, `\"`,
 * `\\`) escapes. A custom-section name is a WAT string, so wabt's own
 * producer spelling cannot be decoded when that escape throws.
 *
 * Today the decoder recognises only `\hh` and the five character escapes and
 * throws "Unsupported WABT name escape." for every `\u{...}` sequence.
 */
describe("WABT custom-section name escapes", () => {
  it("decodes the WAT unicode scalar escape in a section name", () => {
    expect(watString("\\u{2e}\"", 0)).toEqual({
      bytes: Buffer.from([0x2e]),
      end: 7,
    });
    expect(watString("\\u{3b1}\"", 0).bytes).toEqual(
      Buffer.from([0xce, 0xb1]),
    );
  });

  it("keeps decoding byte and character escapes", () => {
    expect(watString("\\2e\"", 0).bytes).toEqual(Buffer.from([0x2e]));
    expect(watString("a\\nb\"", 0).bytes).toEqual(
      Buffer.from([0x61, 0x0a, 0x62]),
    );
  });
});