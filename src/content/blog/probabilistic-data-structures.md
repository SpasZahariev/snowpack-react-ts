---
title: Probabilistic data structures and which way they lie
date: 2026-08-18
description: Bloom filters, Count-Min Sketch, HyperLogLog, t-digest and MinHash, framed by the question each one answers and the direction of its errors.
tags: Data Structures, Algorithms, Redis
---

Some questions are easy to answer exactly until the data gets big. Have I seen this item? How many times? How many different ones? The exact answer usually means remembering every item.

Probabilistic data structures give up some exactness in return for a small amount of memory. For each one I try to remember two things: the question it answers, and the direction in which it can be wrong. The second one decides whether I can use it safely.

## Bloom filter: have I seen this?

A Bloom filter is an array of bits plus a few hash functions. To add an item, hash it to several positions and set those bits. To check an item, look at the same positions. If any bit is 0, the item was never added. If they are all 1, it was probably added, but other items may have set those bits between them.

**How it errs:** false positives only. "No" is certain, "yes" means "probably".

![Bloom filter bits after adding alice and bob. Looking up dave hits a 0 bit; looking up zoe hits only 1 bits.](../../images/blog/bloom-filter.svg)

*Alice and Bob each set three bits. Dave hits a 0, so he was never added. Zoe was never added either, but the other two have set all of her bits.*

Here is a small one in TypeScript. It derives all its positions from two hash values, which is a common shortcut:

```typescript
import { createHash } from "node:crypto";

class BloomFilter {
  private bits: Uint8Array;

  constructor(private size: number, private hashes: number) {
    this.bits = new Uint8Array(Math.ceil(size / 8));
  }

  private positions(item: string): number[] {
    const digest = createHash("sha256").update(item).digest();
    const h1 = digest.readUInt32BE(0);
    const h2 = digest.readUInt32BE(4);
    return Array.from(
      { length: this.hashes },
      (_, i) => (h1 + i * h2) % this.size,
    );
  }

  add(item: string): void {
    for (const p of this.positions(item)) this.bits[p >> 3] |= 1 << (p & 7);
  }

  mightContain(item: string): boolean {
    return this.positions(item).every(
      (p) => (this.bits[p >> 3] & (1 << (p & 7))) !== 0,
    );
  }
}

const filter = new BloomFilter(100_000, 7);
for (let i = 0; i < 10_000; i++) filter.add(`user-${i}`);

let missed = 0;
let falsePositives = 0;
for (let i = 0; i < 10_000; i++) {
  if (!filter.mightContain(`user-${i}`)) missed++;
  if (filter.mightContain(`stranger-${i}`)) falsePositives++;
}
console.log({ missed, falsePositives });
```

Running it gives `missed: 0` and `falsePositives: 90`. That is a 0.9% false positive rate for 10,000 items in 12.5 KB of bits, close to the 0.8% the theory predicts.

My notes say "be careful with these", and there are two good reasons. You can't remove an item from a plain Bloom filter, because clearing its bits might also remove others. And if you add many more items than you sized it for, the bits fill up and nearly every answer becomes "probably yes".

A good fit is skipping expensive work: if the filter says no, don't bother with the disk read. A false positive then only costs you one wasted lookup.

## Count-Min Sketch: how many times?

This one is a small grid of counters, with one hash function per row. Each time an item arrives, it increments one counter in every row. To read its count, take the **minimum** of its counters.

Collisions can only add to a counter, so the smallest one has the least noise.

![A grid of counters, one row per hash function. The item maps to 7, 5 and 9, so the estimate is 5.](../../images/blog/count-min-sketch.svg)

*Looking up one item. Other items have inflated some of its counters, so the smallest is the best estimate.*

**How it errs:** upwards only, as long as you never decrement. The estimate is always at least the true count.

It works well for finding heavy hitters. Rare items are less reliable, since a few collisions with a popular item can dwarf their real count.

## HyperLogLog: how many different ones?

HyperLogLog estimates cardinality, such as unique visitors to a page. I had this one written down wrong, so here is the version I want to remember.

It uses one hash function. Some bits of the hash choose a register, and in the remaining bits you count the position of the first 1. Each register keeps the **maximum** position it has seen. A long run of zeros is rare, so seeing one suggests that many different values have gone past. The estimate combines all the registers using a harmonic mean, plus corrections.

Duplicates have no effect, because the same value always gives the same hash.

**How it errs:** in both directions. The result can be a little high or a little low.

[Redis](https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/) has it built in, using at most 12 KB per key with a standard error of 0.81%:

```bash
redis-cli PFADD visitors alice bob alice
redis-cli PFCOUNT visitors
```

You can also merge several with `PFMERGE`, so daily counters can be combined into a weekly one without counting returning visitors twice. What you can't do is ask who the visitors were.

## t-digest: what is the p99.9?

Averaging percentiles from several machines gives you nonsense, and keeping every measurement is expensive. A t-digest groups nearby values into weighted centroids, each holding a mean and a count.

The clever part is where it spends its detail. Centroids near the middle may represent many values, while those near the extremes are kept **small**, down to single values. That makes it precise at the tails, which is where p99 and p99.9 live.

**How it errs:** in both directions, usually least at the extremes.

## MinHash: how similar are these?

MinHash turns a set into a short signature. For each of many hash functions, keep the minimum hash value across the set's items. The chance that two sets agree on one of those minimums equals their Jaccard similarity: the size of the intersection divided by the size of the union. The fraction of matching positions is therefore an estimate of similarity.

**How it errs:** in both directions, and less with longer signatures.

SimHash is related but works differently. It combines the hashes of an item's features, which can be weighted, into one fingerprint. Similar inputs end up with fingerprints that differ in only a few bits.

Both pair with locality-sensitive hashing (LSH), which puts likely matches in the same bucket so that you don't compare every pair. Ordinary hash tables try to avoid collisions, whereas here a collision between similar items is the goal. LSH can still miss a similar pair or suggest a bad one, so check the candidates afterwards.

## Before using one

I'd ask what happens when the answer is wrong. An extra disk read is fine. Refusing a real customer because a Bloom filter said "probably" is not, unless an exact check follows. And if the exact version fits comfortably in memory, a plain `Set` or `Map` is easier to live with.
