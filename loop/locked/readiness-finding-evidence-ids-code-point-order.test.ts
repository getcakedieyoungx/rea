import { describe, expect, it } from "vitest";

import { readinessFinding } from "../../../src/domain/reconstructionReadinessFindingHelpers.js";

// U+FFFD is a BMP code point (0xFFFD). U+10000 is a supplementary code point
// encoded as the UTF-16 units 0xD800 0xDC00, so plain `Array#sort()` — which
// orders by UTF-16 code unit — puts U+10000 before U+FFFD, while canonical
// code-point order (the repository's `compareUnicodeCodePoints` owner, used by
// `readinessFindingOrder` in the same module) puts U+FFFD first.
const BMP_CODE_POINT = "\uFFFD";
const SUPPLEMENTARY_CODE_POINT = "\u{10000}";

describe("readinessFinding evidence_ids canonical ordering", () => {
  it("orders evidence_ids by Unicode code point, matching readinessFindingOrder", () => {
    const finding = readinessFinding(
      "referenced-evidence-missing",
      "reconstruction" as never,
      "unknown",
      "Two referenced Evidence ids are absent from the bundle.",
      [SUPPLEMENTARY_CODE_POINT, BMP_CODE_POINT],
    );

    expect(finding.evidence_ids).toEqual([
      BMP_CODE_POINT,
      SUPPLEMENTARY_CODE_POINT,
    ]);
  });
});