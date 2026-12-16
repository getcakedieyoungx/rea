import { describe, it, expect } from 'vitest';

import { consumeWithOrderedReads } from '../../../src/artifacts/OrderedReads.js';

const itemStream = (count: number): AsyncIterable<number> => ({
  async *[Symbol.asyncIterator]() {
    for (let index = 0; index < count; index += 1) yield index;
  },
});

const identity = async (item: number): Promise<number> => item;
const ignore = async (_item: number, _value: number): Promise<void> => {};

describe('consumeWithOrderedReads rejects a width that cannot bound concurrency', () => {
  it('refuses NaN width instead of starting every read without a bound', async () => {
    // Today `pending.length >= Number.NaN` is always false, so the limiter is
    // silently disabled and all reads run concurrently; nothing throws.
    await expect(
      consumeWithOrderedReads(itemStream(3), Number.NaN, identity, ignore),
    ).rejects.toBeInstanceOf(RangeError);
  });

  it('refuses zero and negative widths while a valid width still works', async () => {
    await expect(
      consumeWithOrderedReads(itemStream(3), 0, identity, ignore),
    ).rejects.toBeInstanceOf(RangeError);
    await expect(
      consumeWithOrderedReads(itemStream(3), -1, identity, ignore),
    ).rejects.toBeInstanceOf(RangeError);

    const seen: number[] = [];
    await consumeWithOrderedReads(
      itemStream(3),
      2,
      async (item) => item * 2,
      async (_item, value) => {
        seen.push(value);
      },
    );
    expect(seen).toEqual([0, 2, 4]);
  });
});