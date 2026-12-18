import { describe, it, expect } from "vitest";
import { providerConfigurationRefusal } from "../../../src/domain/providerConfigurationRefusal.js";

describe("providerConfigurationRefusal", () => {
  it("does not append a second period when the provider message already ends with one", () => {
    const failure = Object.assign(new Error("Missing binary."), {
      diagnostics: { remediation: "Install it" },
    });
    const refusal = providerConfigurationRefusal("hopper", "open_binary", failure);
    expect(refusal.userMessage).toBe("Missing binary. Install it.");
    expect(refusal.userMessage).not.toContain("..");
  });

  it("does not double the period when no remediation is supplied", () => {
    const failure = new Error("Provider is not configured.");
    const refusal = providerConfigurationRefusal("ghidra", "open_binary", failure);
    expect(refusal.userMessage).toBe("Provider is not configured.");
  });
});