import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import {
  createWebTextArtifact,
  webTextArtifactSchema,
} from "../../../src/domain/webContentArtifact.js";

const artifactWithMediaType = (mediaType: string) => {
  const text = "body";
  return {
    sha256: createHash("sha256").update(text).digest("hex"),
    bytes: Buffer.byteLength(text),
    media_type: mediaType,
    charset: "utf-8" as const,
    text,
  };
};

describe("web text artifact media type control characters", () => {
  it("rejects a media type that carries a CRLF header injection", () => {
    // A media type is an HTTP field value token; CR/LF ends the field and
    // cannot belong to a valid MIME type. The factory must not mint an
    // artifact whose media_type could inject a header.
    expect(() =>
      createWebTextArtifact("body", "text/plain\r\nx-injected: yes"),
    ).toThrow();
    expect(() => createWebTextArtifact("body", "text/plain\n")).toThrow();
  });

  it("rejects stored artifacts whose media type contains CR or LF", () => {
    expect(
      webTextArtifactSchema.safeParse(
        artifactWithMediaType("text/plain\r\nx-injected: yes"),
      ).success,
    ).toBe(false);
    expect(
      webTextArtifactSchema.safeParse(artifactWithMediaType("text/plain\n"))
        .success,
    ).toBe(false);
    // Ordinary media types remain valid.
    expect(webTextArtifactSchema.safeParse(artifactWithMediaType("text/plain")).success).toBe(
      true,
    );
  });
});