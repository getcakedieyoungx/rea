import { describe, expect, it } from "vitest";

import { readCompressed } from "../../../src/dotnet/ManagedMemberInspectorCore.js";
import { ManagedReaderFailure } from "../../../src/dotnet/ManagedReaderFailure.js";

/** Detail of the typed failure `readCompressed` reports for one input. */
const failureDetail = (bytes: readonly number[]): string => {
  try {
    readCompressed(Buffer.from(bytes), 0);
  } catch (cause: unknown) {
    if (cause instanceof ManagedReaderFailure) return cause.issue.detail;
    throw cause;
  }
  throw new Error("Expected readCompressed to reject an unterminated encoding");
};

describe("readCompressed", () => {
  // ECMA-335 II.23.2 decides the width from the leading bits alone: 0b10 is a
  // two-byte encoding and 0b110 a four-byte one. When the bytes that encoding
  // declares are missing, the input is truncated; it is not a reserved prefix.
  it("reports a truncated two-byte encoding as truncated, not reserved", () => {
    expect(failureDetail([0x80])).toBe("truncated compressed integer");
  });

  it("reports a truncated four-byte encoding as truncated, not reserved", () => {
    expect(failureDetail([0xc0, 0x01, 0x02])).toBe(
      "truncated compressed integer",
    );
  });
});
