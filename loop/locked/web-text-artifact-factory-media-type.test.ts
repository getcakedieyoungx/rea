import { describe, it, expect } from "vitest";

import {
  createWebTextArtifact,
  webTextArtifactSchema,
} from "../../../src/domain/webContentArtifact.js";

describe("createWebTextArtifact: a factory must not emit a value its own schema rejects", () => {
  it("rejects an empty media type instead of building an invalid artifact", () => {
    // The companion schema in this same module requires
    // `media_type: z.string().min(1)`, yet the factory copies whatever media
    // type it is handed. Every web-source boundary parses the result with that
    // schema, so the factory currently returns a value that cannot be read
    // back. Today this call does not throw and the returned artifact fails
    // `webTextArtifactSchema`.
    expect(() => createWebTextArtifact("hello", "")).toThrow();
  });

  it("produced artifacts always satisfy the module's own schema", () => {
    // The inconsistency is observable without trusting an exception: the
    // constructor succeeded, so the value handed back must validate.
    expect(
      webTextArtifactSchema.safeParse(createWebTextArtifact("hello", "")).success,
    ).toBe(true);
  });

  it("keeps the valid construction shape and content addressing unchanged", () => {
    const artifact = createWebTextArtifact("merhaba 😀", "text/plain");

    expect(webTextArtifactSchema.safeParse(artifact).success).toBe(true);
    expect(artifact).toMatchObject({
      media_type: "text/plain",
      charset: "utf-8",
      text: "merhaba 😀",
      bytes: Buffer.byteLength("merhaba 😀"),
    });
    expect(artifact.sha256).toMatch(/^[a-f0-9]{64}$/u);
  });
});