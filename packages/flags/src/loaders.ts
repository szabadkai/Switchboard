import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Registry } from './types';

export interface ConfigLoader {
  load(): Promise<Registry>;
}

export class FileConfigLoader implements ConfigLoader {
  constructor(private path: string) {}
  async load(): Promise<Registry> {
    const raw = readFileSync(this.path, 'utf-8');
    const registry = JSON.parse(raw) as Registry;
    return registry;
  }
}

export class HttpConfigLoader implements ConfigLoader {
  constructor(private baseUrl: string) {}
  async load(): Promise<Registry> {
    const url = new URL('/bundle', this.baseUrl).toString();
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch config: ${res.status}`);
    const data = (await res.json()) as Registry;
    return data;
  }
}

export function resolveLocalBundle(root: string): string {
  return join(root, 'configs', 'flags.json');
}
