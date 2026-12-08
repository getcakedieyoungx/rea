import { describe, expect, it } from "vitest";

import { boundedViewMessages } from "../../../src/domain/analysisView/analysisViewCoverage.js";
import { compareUnicodeCodePoints } from "../../../src/domain/unicodeCodePointOrder.js";

describe("bounded view message truncation ordering", () => {
  it("keeps the omission notice inside the canonical code-point order", () => {
    // Each value costs (length * 18 + 6) * 3 wire bytes, so 40 values of ~1012
    // code units overflow the 256 KiB message budget by a wide margin and the
    // function must truncate and append its omission notice. The retained
    // limitations are returned through `uniqueSorted`, but the notice is
    // concatenated after them, so the returned list is not sorted: the notice
    // ("36 additional limitations omitted ...") starts with a digit and must
    // therefore precede every "message-…" entry.
    const values = Array.from(
      { length: 40 },
      (_, index) => `message-${String(index).padStart(2, "0")}-${"x".repeat(1000)}`,
    );

    const bounded = boundedViewMessages(values, "ev-example", "limitations");

    expect(bounded.length).toBeLessThan(values.length);
    expect(bounded).toEqual([...bounded].sort(compareUnicodeCodePoints));
  });
});