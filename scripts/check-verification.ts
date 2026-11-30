import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { verificationChecks } from '../src/lib/verification-checks.ts';
import { getEngineSource } from './engine-source.ts';

const [enginePath, ...extra] = process.argv.slice(2);
if (extra.length) throw new Error('Usage: node scripts/check-verification.ts [ENGINE_SOURCE]');
const { directory: source, revision } = getEngineSource(enginePath);

for (const check of verificationChecks) {
  const manifest = JSON.parse(readFileSync(resolve(source, check.directory, 'package.json'), 'utf8')) as {
    name: string;
    scripts?: Record<string, string>;
  };
  if ('package' in check) assert.equal(manifest.name, check.package);
  assert.ok(manifest.scripts?.[check.script], 'Missing check ' + check.script + ' in ' + manifest.name);
}
console.log(`Verified ${verificationChecks.length} documented commands against getriebe-ts ${revision}.`);
