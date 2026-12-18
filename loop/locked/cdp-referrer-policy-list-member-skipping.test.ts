import { describe, it, expect } from "vitest";

import { safeResponseMetadata } from "../../../src/browser/CdpSafeMetadata.js";

const metadata = (headers: Record<string, string>) =>
  safeResponseMetadata(
    "req-1",
    "https://example.test/",
    { mimeType: "text/html", headers },
    new Set<string>(),
  ).response.policies.referrer_policy;

describe("Referrer-Policy header list membership", () => {
  it("skips invalid list members instead of discarding the whole header", () => {
    // Fetch splits Referrer-Policy on commas and processes each member; an
    // unrecognized member is ignored, and the last recognized policy wins.
    // Fails today: `referrerPolicy` returns null as soon as any member contains
    // a character outside [a-z-] (e.g. an empty member `""` or `bogus!`).
    expect(metadata({ "referrer-policy": "no-referrer, same-origin" })).toBe(
      "same-origin",
    );
    expect(metadata({ "referrer-policy": "no-referrer, , same-origin" })).toBe(
      "same-origin",
    );
    expect(metadata({ "referrer-policy": "no-referrer, bogus!, same-origin" })).toBe(
      "same-origin",
    );
  });

  it("reads only the semicolon-free leading token of each member", () => {
    // Each list member is parsed as a token with optional parameters; a
    // parameterized member such as `no-referrer;foo=same-origin` still yields
    // its leading token. Fails today: the `;` fails the [a-z-] check -> null.
    expect(metadata({ "referrer-policy": "no-referrer;foo=same-origin" })).toBe(
      "no-referrer",
    );
    expect(metadata({ "referrer-policy": "origin; x=1, unsafe-url; y=2" })).toBe(
      "unsafe-url",
    );
  });
});