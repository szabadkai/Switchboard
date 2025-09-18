import { chooseWeighted, percentile } from './bucketer';
import type { Registry, UserContext } from './types';

export class Evaluator {
  constructor(private registry: Registry) {}

  isInRequiredSegments(user: UserContext, requires?: string[]): boolean {
    if (!requires || requires.length === 0) return true;
    const segments = this.registry.segments || {};
    return requires.every((segKey) => {
      const seg = segments[segKey];
      if (!seg) return false;
      if (seg.userIds && seg.userIds.length > 0) {
        return seg.userIds.includes(user.id);
      }
      // Future: evaluate rule DSL
      return false;
    });
  }

  isEnabled(user: UserContext, flagKey: string): boolean {
    const flag = this.registry.flags[flagKey];
    if (!flag) return false;
    // Segment gate
    if (!this.isInRequiredSegments(user, flag.requiresSegments)) return false;
    // Rollout gate
    if (typeof flag.rollout === 'number') {
      const p = percentile(user.id, this.registry.seed || flag.key);
      if (p >= flag.rollout) return false;
    }
    return flag.default;
  }

  getVariant(user: UserContext, experimentKey: string): string {
    const exp = this.registry.experiments?.[experimentKey];
    if (!exp || exp.variants.length === 0) return 'control';
    const seed = exp.seed || `${this.registry.seed || 'seed'}:${experimentKey}`;
    return chooseWeighted(user.id, seed, exp.variants);
  }

  getValue<T = unknown>(user: UserContext, key: string, fallback: T): T {
    // Placeholder for future typed values; defer to flags for now
    return fallback;
  }
}

