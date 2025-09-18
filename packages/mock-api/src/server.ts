import http from 'node:http';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
// Resolve repo root by default; allow override via ROOT_DIR
const ROOT = process.env.ROOT_DIR || join(__dirname, '../../../');

function csvToIds(csvPath: string): string[] {
  if (!existsSync(csvPath)) return [];
  const raw = readFileSync(csvPath, 'utf-8');
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
}

function loadBundle() {
  const flagsPath = join(ROOT, 'configs', 'flags.json');
  const flags = JSON.parse(readFileSync(flagsPath, 'utf-8'));
  const segDir = join(ROOT, 'data', 'segments');
  const segments: Record<string, { key: string; userIds: string[] }> = {};
  try {
    const files = readdirSync(segDir);
    for (const f of files) {
      if (!f.endsWith('.csv')) continue;
      const key = f.replace(/\.csv$/, '');
      segments[key] = { key, userIds: csvToIds(join(segDir, f)) };
    }
  } catch (err) {
    if (process.env.DEBUG) {
      // eslint-disable-next-line no-console
      console.warn('[mock-api] segments directory missing or unreadable', err);
    }
  }
  const bundle = { ...flags, segments };
  return bundle;
}

const server = http.createServer((req, res) => {
  if (!req.url) return;
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  if (req.url === '/bundle') {
    const bundle = loadBundle();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(bundle));
    return;
  }
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[mock-api] listening on http://localhost:${PORT}`);
});
