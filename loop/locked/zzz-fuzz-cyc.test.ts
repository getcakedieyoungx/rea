import { describe, it, expect } from "vitest";

import { cyclicDependencyIndices } from "../../../src/domain/rust/rustBinary.js";

// brute force: node i is cyclic if i reaches i
const reaches = (
  edges: readonly (readonly number[])[],
  start: number,
): Set<number> => {
  const seen = new Set<number>();
  const stack = [start];
  while (stack.length > 0) {
    const index = stack.pop()!;
    for (const next of edges[index] ?? []) {
      if (next < edges.length && !seen.has(next)) {
        seen.add(next);
        stack.push(next);
      }
    }
  }
  return seen;
};

const brute = (edges: readonly (readonly number[])[]): number[] => {
  const out: number[] = [];
  for (let index = 0; index < edges.length; index += 1)
    if (reaches(edges, index).has(index)) out.push(index);
  return out;
};

describe("fuzz cyclicDependencyIndices", () => {
  it("matches brute force on random graphs", () => {
    let seed = 12345;
    const rnd = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    const failures: string[] = [];
    for (let iteration = 0; iteration < 3000; iteration += 1) {
      const n = 1 + Math.floor(rnd() * 5);
      const edges: number[][] = [];
      for (let index = 0; index < n; index += 1) {
        const out: number[] = [];
        for (let target = 0; target < n; target += 1)
          if (rnd() < 0.3) out.push(target);
        edges.push(out);
      }
      const packages = edges.map((dependencies) => ({ dependencies }));
      const actual = cyclicDependencyIndices(packages);
      const expected = brute(edges);
      if (JSON.stringify(actual) !== JSON.stringify(expected))
        failures.push(
          `${JSON.stringify(edges)} -> ${JSON.stringify(actual)} != ${JSON.stringify(expected)}`,
        );
    }
    expect(failures.slice(0, 5)).toEqual([]);
  });
});
