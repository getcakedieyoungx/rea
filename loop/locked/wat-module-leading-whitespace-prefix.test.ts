import { describe, expect, it } from "vitest";

import { parseWabtWat } from "../../../src/wasm/WabtWat.js";

describe("parseWabtWat module prefix admission", () => {
  it("accepts a module whose leading whitespace precedes the module keyword", () => {
    // WABT output reaches REA through stdio/files and can carry a leading
    // newline or indentation. The body scanner already treats whitespace at
    // depth 0 as insignificant, so the prefix guard must not reject it.
    const result = parseWabtWat("  (module\n)\n");
    expect(result.imports).toEqual([]);
    expect(result.exports).toEqual([]);
    expect(result.customSectionNames).toEqual([]);
  });

  it("still rejects content that is not a module form", () => {
    expect(() => parseWabtWat("(binary\n)")).toThrow();
    expect(() => parseWabtWat("random text")).toThrow();
  });
});