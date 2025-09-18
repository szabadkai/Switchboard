import { Evaluator } from '../src/evaluator';
import type { Registry } from '../src/types';

const registry: Registry = {
  seed: 'test-seed',
  flags: {
    newEditorUI: {
      key: 'newEditorUI',
      default: true,
      requiresSegments: ['beta'],
      rollout: 100,
    },
  },
  experiments: {
    exp: {
      key: 'exp',
      variants: [
        { name: 'control', weight: 50 },
        { name: 'treatment', weight: 50 },
      ],
    },
  },
  segments: {
    beta: { key: 'beta', userIds: ['u1', 'u2'] },
  },
};

describe('Evaluator', () => {
  it('enables flag for user in segment', () => {
    const ev = new Evaluator(registry);
    expect(ev.isEnabled({ id: 'u1' }, 'newEditorUI')).toBe(true);
  });

  it('disables flag for user not in segment', () => {
    const ev = new Evaluator(registry);
    expect(ev.isEnabled({ id: 'u9' }, 'newEditorUI')).toBe(false);
  });

  it('returns a variant', () => {
    const ev = new Evaluator(registry);
    const v = ev.getVariant({ id: 'u1' }, 'exp');
    expect(['control', 'treatment']).toContain(v);
  });
});

