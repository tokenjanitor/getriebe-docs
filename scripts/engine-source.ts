import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const sibling = fileURLToPath(new URL('../../getriebe-ts', import.meta.url));

export function getEngineSource(path = process.env.GETRIEBE_ENGINE_SOURCE ?? sibling) {
  const directory = resolve(path);
  const [revision, main] = execFileSync('git', ['rev-parse', 'HEAD', 'refs/heads/main'], {
    cwd: directory,
    encoding: 'utf8',
  }).trim().split('\n');
  if (!revision || revision !== main) {
    throw new Error('Check out getriebe-ts main before building the documentation.');
  }
  execFileSync('git', ['diff', '--exit-code', '--quiet', 'HEAD'], { cwd: directory });
  return { directory, revision };
}
