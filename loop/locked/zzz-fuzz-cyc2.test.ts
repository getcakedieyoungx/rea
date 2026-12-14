import { describe, it } from "vitest";

import { compareUnicodeCodePoints } from "../../../src/domain/unicodeCodePointOrder.js";
import {
  htmlUrlText,
  percentDecodeUrlPath,
} from "../../../src/domain/artifactPathSyntax.js";
import {
  normalizeKunaAddress,
  compareKunaAddresses,
} from "../../../src/kuna/KunaAddress.js";
import {
  offsetDateTimeInstantFromEpochMilliseconds,
  parseOffsetDateTimeInstant,
} from "../../../src/domain/offsetDateTime.js";

describe("probe", () => {
  it("unicode", () => {
    const reference = (a: string, b: string): number => {
      const left = [...a].map((c) => c.codePointAt(0)!);
      const right = [...b].map((c) => c.codePointAt(0)!);
      for (let i = 0; i < Math.min(left.length, right.length); i += 1)
        if (left[i] !== right[i]) return left[i]! < right[i]! ? -1 : 1;
      return left.length === right.length
        ? 0
        : left.length < right.length
          ? -1
          : 1;
    };
    const samples = [
      "",
      "a",
      "A",
      "\u00e9",
      "\u{1f600}",
      "\ue000",
      "\uffff",
      "ab",
      "a\u{1f600}",
      "\u{1f600}a",
      "\ud800",
      "\udfff",
      "\udc00\ud800",
      "abc",
      "abd",
      "\u0000",
    ];
    const failures: string[] = [];
    for (const a of samples)
      for (const b of samples) {
        const actual = Math.sign(compareUnicodeCodePoints(a, b));
        const expected = reference(a, b);
        if (actual !== expected)
          failures.push(
            `${JSON.stringify(a)} vs ${JSON.stringify(b)}: ${String(actual)} != ${String(expected)}`,
          );
      }
    console.log("UNICODE FAILURES", JSON.stringify(failures));
  });

  it("percent", () => {
    const samples = [
      "a",
      "%41",
      "%",
      "%zz",
      "%4",
      "100%",
      "a%2",
      "%C3%A9",
      "%ff",
      "\u0000",
      "x%00y",
      "%e2%82",
      "%80",
    ];
    console.log(
      "PERCENT",
      JSON.stringify(
        samples.map((s) => [s, percentDecodeUrlPath(s)]),
      ),
    );
  });

  it("url", () => {
    const samples = [
      " a ",
      "\u0000a\u0000",
      "a\tb\nc\rd",
      "\u0001 a \u0002",
      "a b",
      "\u007f a",
    ];
    console.log("HTMLURL", JSON.stringify(samples.map((s) => [s, htmlUrlText(s)])));
  });

  it("kuna", () => {
    const samples = [
      "0x0",
      "0x00",
      "0x0000000000000001",
      "0xABCDEF",
      "0X1",
      "0xffffffffffffffff",
      "1",
      "0x",
      "0x1g",
      "0x00000000000000001",
    ];
    console.log("KUNA", JSON.stringify(samples.map((s) => [s, normalizeKunaAddress(s)])));
    console.log(
      "KUNA ORDER",
      JSON.stringify([
        compareKunaAddresses("0x2", "0x10"),
        compareKunaAddresses("0xa", "0xA"),
        compareKunaAddresses("0x0", "0x0"),
      ]),
    );
  });

  it("epoch", () => {
    const values = [
      0, 1, -1, 1500, -1500, 999, -999, 1_000, -1_000, 123_456, -123_456,
      1.5, 0.5, -0.5,
    ];
    console.log(
      "EPOCH",
      JSON.stringify(values.map((v) => [v, offsetDateTimeInstantFromEpochMilliseconds(v)])),
    );
    const texts = [
      "2020-01-01T00:00:00Z",
      "2020-01-01T00:00:00.123456789Z",
      "1969-12-31T23:59:59.500Z",
      "2020-01-01T00:00:00+05:30",
      "0001-01-01T00:00:00Z",
    ];
    const out: unknown[] = [];
    for (const t of texts) {
      try {
        out.push([t, parseOffsetDateTimeInstant(t)]);
      } catch (cause) {
        out.push([t, String(cause)]);
      }
    }
    console.log("EPOCH TEXT", JSON.stringify(out));
  });
});
