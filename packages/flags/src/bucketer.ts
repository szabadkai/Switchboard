import { createHash } from 'node:crypto';

export function percentile(input: string, salt: string = ''): number {
  const h = createHash('sha256').update(`${salt}:${input}`).digest();
  // Use first 6 bytes to form an integer for stability
  const val = h.readUIntBE(0, 6); // 48-bit
  // Map to [0,100)
  return (val % 1000000) / 10000; // 0.00 - 99.99
}

export type Weighted = { name: string; weight: number };

export function chooseWeighted(
  userKey: string,
  seed: string,
  items: Weighted[],
): string {
  const total = items.reduce((s, v) => s + v.weight, 0);
  if (total <= 0) return items[0]?.name ?? 'control';
  const p = percentile(userKey, seed) * total; // 0..total
  let acc = 0;
  for (const item of items) {
    acc += item.weight;
    if (p < acc) return item.name;
  }
  return items[items.length - 1].name;
}
