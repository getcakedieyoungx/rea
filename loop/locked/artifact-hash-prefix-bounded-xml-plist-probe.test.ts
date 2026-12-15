import { createHash } from "node:crypto";
import { Readable } from "node:stream";

import { describe, it, expect } from "vitest";

import {
  ARTIFACT_CLASSIFICATION_PREFIX_BYTES,
  hashReadable,
} from "../../../src/artifacts/ArtifactHash.js";

describe("hashReadable classification prefix bound", () => {
  it("keeps the retained prefix at 8192 bytes while the XML plist probe is still pending", async () => {
    const leadingSpaces = Buffer.alloc(20_000, 0x20);
    const document = Buffer.from('<?xml version="1.0"?><plist version="1.0">');
    const payload = Buffer.concat([leadingSpaces, document]);

    const result = await hashReadable(Readable.from([payload]));

    // The whole stream is still hashed and counted.
    expect(result.bytes).toBe(payload.length);
    expect(result.sha256).toBe(createHash("sha256").update(payload).digest("hex"));

    // The retained classification prefix stays bounded by its declared limit,
    // and is exactly the first 8192 bytes of the stream.
    expect(result.prefix.length).toBeLessThanOrEqual(
      ARTIFACT_CLASSIFICATION_PREFIX_BYTES,
    );
    expect(result.prefix.equals(payload.subarray(0, 8_192))).toBe(true);
  });
});