import { describe, it, expect } from "vitest";

import { readFileHandleChunks } from "../../../src/filesystem/readFileHandleChunks.js";

type ChunkHandle = Parameters<typeof readFileHandleChunks>[0];

/** Positional-read fake: never returns more bytes than the file holds. */
const handleOver = (bytes: Buffer): ChunkHandle =>
  ({
    read: async (
      buffer: Buffer,
      offset: number,
      length: number,
      position: number | null,
    ) => {
      const start = position ?? 0;
      const available = Math.max(0, bytes.length - start);
      const count = Math.max(
        0,
        Math.min(length, available, buffer.length - offset),
      );
      bytes.copy(buffer, offset, start, start + count);
      return { bytesRead: count, buffer };
    },
  }) as unknown as ChunkHandle;

const drain = async (
  stream: ReturnType<typeof readFileHandleChunks>,
): Promise<Buffer> => {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk as Buffer));
  return Buffer.concat(chunks);
};

describe("readFileHandleChunks coverage boundary", () => {
  it("reports a bounded read that stopped at its own end as boundary range", async () => {
    const stream = readFileHandleChunks(handleOver(Buffer.from("0123456789")), {
      start: 0,
      end: 3,
    });
    expect((await drain(stream)).toString("utf8")).toBe("0123");
    // The read covered exactly bytes 0..3, so the file did not end there.
    expect(stream.readCoverage()).toEqual({
      kind: "complete",
      bytes: 4n,
      boundary: "range",
    });
  });

  it("still reports the file end as boundary eof when the range is longer than the file", async () => {
    const stream = readFileHandleChunks(handleOver(Buffer.from("0123456789")), {
      start: 0,
      end: 99,
    });
    expect((await drain(stream)).length).toBe(10);
    expect(stream.readCoverage()).toEqual({
      kind: "complete",
      bytes: 10n,
      boundary: "eof",
    });
  });
});