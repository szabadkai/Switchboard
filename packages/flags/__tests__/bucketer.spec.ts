import { percentile, chooseWeighted } from '../src/bucketer';

describe('bucketer', () => {
  it('is deterministic for same input', () => {
    const a = percentile('user_1', 'seed');
    const b = percentile('user_1', 'seed');
    expect(a).toBe(b);
  });

  it('chooses a variant by weight', () => {
    const v = chooseWeighted('user_2', 'seed', [
      { name: 'A', weight: 1 },
      { name: 'B', weight: 99 },
    ]);
    expect(['A', 'B']).toContain(v);
  });
});

