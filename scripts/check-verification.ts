import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import revisions from '../reference-source.json' with { type: 'json' };
import { verificationChecks } from '../src/lib/verification-checks.ts';

const [source, ...extra] = process.argv.slice(2);
if (!source || extra.length) throw new Error('Usage: node scripts/check-verification.ts ENGINE_SOURCE');

const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: source, encoding: 'utf8' }).trim();
assert.equal(revision, revisions.engine, 'Use the documented engine source revision.');
execFileSync('git', ['diff', '--exit-code', '--quiet', 'HEAD'], { cwd: source });

for (const check of verificationChecks) {
  const manifest = JSON.parse(readFileSync(resolve(source, check.directory, 'package.json'), 'utf8')) as {
    name: string;
    scripts?: Record<string, string>;
  };
  if ('package' in check) assert.equal(manifest.name, check.package);
  assert.ok(manifest.scripts?.[check.script], 'Missing check ' + check.script + ' in ' + manifest.name);
}
console.log('Verified ' + verificationChecks.length + ' documented commands against the pinned engine source.');
