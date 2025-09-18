import type { Registry, UserContext } from './types';
import { Evaluator } from './evaluator';

export class FlagManager {
  private evaluator: Evaluator;
  constructor(private registry: Registry) {
    this.evaluator = new Evaluator(registry);
  }

  static from(registry: Registry) {
    return new FlagManager(registry);
  }

  isEnabled(user: UserContext, flagKey: string): boolean {
    return this.evaluator.isEnabled(user, flagKey);
  }

  getVariant(user: UserContext, experimentKey: string): string {
    return this.evaluator.getVariant(user, experimentKey);
  }

  getValue<T = unknown>(user: UserContext, key: string, fallback: T): T {
    return this.evaluator.getValue(user, key, fallback);
  }
}

