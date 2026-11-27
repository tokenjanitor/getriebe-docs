import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import revisions from '../reference-source.json' with { type: 'json' };
import snapshot from '../reference-snapshot.json' with { type: 'json' };

assert.deepEqual(snapshot.revisions, revisions, 'Regenerate the reference after changing the documented revisions.');
for (const [file, expected] of Object.entries(snapshot.hashes)) {
  const contents = readFileSync(new URL('../' + file, import.meta.url));
  assert.equal(createHash('sha256').update(contents).digest('hex'), expected, 'Regenerate the reference for ' + file);
}
console.log('Verified ' + Object.keys(snapshot.hashes).length + ' files in the generated reference snapshot.');
