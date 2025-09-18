// Validate configs/flags.json against JSON Schema and extra rules
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const Ajv = require('ajv');
const addFormats = require('ajv-formats');

function fail(msg) {
  console.error(`\n[validate-config] ${msg}`);
  process.exit(1);
}

try {
  const root = process.cwd();
  const flagsPath = join(root, 'configs', 'flags.json');
  const schemaPath = join(root, 'configs', 'schema', 'flags.schema.json');
  const data = JSON.parse(readFileSync(flagsPath, 'utf-8'));
  const schema = JSON.parse(readFileSync(schemaPath, 'utf-8'));

  const ajv = new Ajv({ allErrors: true, allowUnionTypes: true });
  addFormats(ajv);
  const validate = ajv.compile(schema);
  const valid = validate(data);
  if (!valid) {
    console.error(validate.errors);
    fail('Schema validation failed');
  }

  // Extra validations
  const flags = data.flags || {};
  const experiments = data.experiments || {};

  // Load CSV-backed segments from data/segments to mirror the mock API
  const fs = require('node:fs');
  const segDir = join(root, 'data', 'segments');
  const csvToIds = (p) =>
    fs
      .readFileSync(p, 'utf-8')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));
  const loadedSegments = {};
  try {
    const files = fs.readdirSync(segDir);
    for (const f of files) {
      if (!f.endsWith('.csv')) continue;
      const key = f.replace(/\.csv$/, '');
      loadedSegments[key] = { key, userIds: csvToIds(join(segDir, f)) };
    }
  } catch (err) {
    // ignore if segments dir missing
  }
  const segments = { ...(data.segments || {}), ...loadedSegments };

  // rollout bounds already checked by schema; verify experiment references & weights
  for (const [key, exp] of Object.entries(experiments)) {
    const sum = exp.variants.reduce((s, v) => s + Number(v.weight || 0), 0);
    if (sum <= 0) fail(`Experiment '${key}' has non-positive total weight`);
  }

  for (const [fkey, flag] of Object.entries(flags)) {
    if (flag.requiresSegments) {
      for (const sKey of flag.requiresSegments) {
        if (!segments[sKey]) {
          fail(`Flag '${fkey}' requires missing segment '${sKey}'`);
        }
      }
    }
    if (flag.experimentKey && !experiments[flag.experimentKey]) {
      fail(`Flag '${fkey}' references missing experiment '${flag.experimentKey}'`);
    }
  }

  console.log('[validate-config] OK');
} catch (err) {
  const msg = err && err.message ? err.message : String(err);
  fail(msg);
}
