import { describe, expect, it } from "vitest";

import {
  createCapturedWebScriptReconciler,
  stableWebResources,
} from "../../../src/domain/webInventory.js";

const RESOURCE = {
  url: "https://example.test/static/app.js",
  origin: "https://example.test",
  type: "script",
  mime_type: "text/javascript",
  content_size: 1024,
} as const;

const SCRIPT = {
  url: RESOURCE.url,
  cdp_hash: null,
  length: null,
  is_module: null,
  language: null,
  source_map_url: null,
  rawUrl: RESOURCE.url,
} as const;

describe("captured web script reconciliation", () => {
  it("resolves a script observed exactly once to its single stable resource key", () => {
    const stable = stableWebResources([RESOURCE]);
    const reconcile = createCapturedWebScriptReconciler(
      [{ ...RESOURCE, rawUrl: RESOURCE.url }],
      stable,
    );

    expect(reconcile(SCRIPT)).toEqual({
      status: "exact",
      resource_key: stable[0]!.resource_key,
    });
  });

  it("does not report ambiguity when the duplicate raw observations reduce to one identity", () => {
    // The same resource observed twice: two raw tree records, one public identity
    // after stableWebResources deduplicates by content digest.
    const stable = stableWebResources([RESOURCE]);
    expect(stable).toHaveLength(1);
    const reconcile = createCapturedWebScriptReconciler(
      [
        { ...RESOURCE, rawUrl: RESOURCE.url },
        { ...RESOURCE, rawUrl: RESOURCE.url },
      ],
      stable,
    );

    const result = reconcile(SCRIPT);

    // A one-element candidate list is a resolved identity, not ambiguity.
    expect(result).toEqual({
      status: "exact",
      resource_key: stable[0]!.resource_key,
    });
  });
});