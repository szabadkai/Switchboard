export type UserContext = {
  id: string;
  accountTier?: string;
  attributes?: Record<string, unknown>;
};

export type Segment = {
  key: string;
  userIds?: string[];
  // Future: rule expressions
};

export type Variant = {
  name: string;
  weight: number; // 0-100 sum
};

export type Experiment = {
  key: string;
  variants: Variant[];
  seed?: string; // salt for bucketing
};

export type FlagConfig = {
  key: string;
  default: boolean;
  requiresSegments?: string[];
  rollout?: number; // 0-100
  experimentKey?: string; // optional link to experiment
};

export type Registry = {
  flags: Record<string, FlagConfig>;
  experiments?: Record<string, Experiment>;
  segments?: Record<string, Segment>;
  seed?: string; // global salt
};

