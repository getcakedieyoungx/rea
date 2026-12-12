import { describe, expect, it } from "vitest";

import { evmInterfaceSchema } from "../../../src/domain/evm/evmInterface.js";

const DIGEST = "a".repeat(64);

const observation = (input: {
  readonly artifactSha256?: string;
  readonly selector?: string;
}) => {
  const selector = input.selector;
  return {
    artifact: {
      path: "/tmp/carrier.hex",
      sha256: input.artifactSha256 ?? DIGEST,
      bytes: selector === undefined ? 0 : 1,
      encoding: "hex" as const,
    },
    bytecode: {
      sha256: DIGEST,
      bytes: selector === undefined ? 0 : 1,
      hex: selector === undefined ? "" : "00",
      digest_algorithm: "sha256" as const,
      kind: "unknown" as const,
      deployment_authenticity: "unknown" as const,
      hardfork: "unknown" as const,
      metadata: null,
    },
    evidence_kind: "inferred" as const,
    functions:
      selector === undefined
        ? []
        : [
            {
              selector,
              bytecode_offset: 0,
              dispatch: "abi" as const,
              inferred_arguments: null,
              inferred_state_mutability: null,
            },
          ],
    discovery_completeness: "unknown" as const,
    runtime_execution: "not-performed" as const,
    diagnostics: { stdout: "", stderr: "", truncated: false },
    limitations: [] as string[],
  };
};

describe("EVM interface identity fields", () => {
  it("accepts the clean digest and selector it already admits", () => {
    expect(evmInterfaceSchema.safeParse(observation({})).success).toBe(true);
    expect(
      evmInterfaceSchema.safeParse(observation({ selector: "0x12345678" }))
        .success,
    ).toBe(true);
  });

  it("rejects a digest or selector whose match ends at a trailing newline", () => {
    // `$` also matches before a final line terminator, so `"<64 hex>\n"` and
    // `"0x12345678\n"` satisfy the current patterns even though neither value
    // is a digest or a selector. Both must be rejected.
    const digestWithNewline = evmInterfaceSchema.safeParse(
      observation({ artifactSha256: `${DIGEST}\n` }),
    );
    const selectorWithNewline = evmInterfaceSchema.safeParse(
      observation({ selector: "0x12345678\n" }),
    );

    expect(digestWithNewline.success).toBe(false);
    expect(selectorWithNewline.success).toBe(false);
  });
});