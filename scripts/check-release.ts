import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import revisions from '../reference-source.json' with { type: 'json' };

const [enginePath, uiPath, modelerPath, ...extra] = process.argv.slice(2);
if (!enginePath || !uiPath || !modelerPath || extra.length) {
  throw new Error('Usage: node scripts/check-release.ts ENGINE_SOURCE UI_SOURCE MODELER_SOURCE');
}

const root = fileURLToPath(new URL('..', import.meta.url));
const engine = resolve(enginePath);
const ui = resolve(uiPath);
const modeler = resolve(modelerPath);
const node = process.execPath;
const cases = resolve(root, 'public/examples');
const requiredNode = readFileSync(resolve(engine, '.node-version'), 'utf8').trim().replace(/^v/, '');
assert.equal(process.versions.node, requiredNode, 'Use the pinned engine Node.js version.');
assert.equal(execFileSync('git', ['rev-parse', 'HEAD'], { cwd: modeler, encoding: 'utf8' }).trim(), revisions.modeler);
execFileSync('git', ['diff', '--exit-code', '--quiet', 'HEAD'], { cwd: modeler });

function run(command: string, args: string[], cwd = root, env = process.env) {
  execFileSync(command, args, { cwd, env, stdio: 'inherit', timeout: 60_000 });
}

run(node, ['scripts/generate-reference.ts', engine, ui, '--check']);
run(node, ['scripts/check-verification.ts', engine]);
const combinedOrder = 'order-approval-with-reviews-and-deadline.bpmn';
const javascriptVotes = 'script-task-javascript.bpmn';
for (const file of ['order-approval-with-deadline.bpmn', 'order-approval-deadline-demo.bpmn', combinedOrder, javascriptVotes]) {
  assert.deepEqual(readFileSync(resolve(cases, file)), readFileSync(resolve(engine, 'apps/server/examples', file)));
}

assert.deepEqual(
  readFileSync(resolve(cases, 'embedded-parallel-ends.bpmn')),
  readFileSync(resolve(engine, 'packages/bpmn/fixtures/embedded-parallel-ends.bpmn')),
);

function snippets(file: string, language: string, expected: number): string[] {
  const source = readFileSync(resolve(root, 'src/content/docs/guides/integration', file), 'utf8');
  const blocks = [...source.matchAll(/^\x60{3}([a-z]+)\r?\n([\s\S]*?)^\x60{3}\s*$/gm)]
    .filter((match) => match[1] === language);
  assert.equal(blocks.length, expected, 'Unexpected ' + language + ' blocks in ' + file);
  return blocks.map((match) => match[2]);
}

const scratch = mkdtempSync(join(tmpdir(), 'getriebe-docs-check-'));
const demoServer = {
  GETRIEBE_HOST: '127.0.0.1',
  GETRIEBE_PORT: '0',
  GETRIEBE_DEMO: 'true',
  GETRIEBE_EXAMPLES: 'true',
  GETRIEBE_JAVASCRIPT_SCRIPT_TASKS: 'false',
  GETRIEBE_SECURE_COOKIES: 'false',
  GETRIEBE_STORAGE: 'sqlite',
  GETRIEBE_SQLITE_PATH: ':memory:',
};

try {
  mkdirSync(join(scratch, 'node_modules/@getriebe'), { recursive: true });
  symlinkSync(resolve(engine, 'packages/workflow'), join(scratch, 'node_modules/@getriebe/workflow'), 'dir');
  symlinkSync(resolve(root, 'node_modules/@types'), join(scratch, 'node_modules/@types'), 'dir');
  writeFileSync(join(scratch, 'package.json'), '{"type":"module"}\n');
  const [intro, deadlines, parallel, scriptTask] = snippets('engine.md', 'ts', 4);
  writeFileSync(join(scratch, 'engine.ts'), [intro, deadlines, parallel].join('\n'));
  writeFileSync(join(scratch, 'script-task.ts'), scriptTask);
  writeFileSync(join(scratch, 'run-workflow.ts'), readFileSync(resolve(cases, 'run-workflow.ts')));
  writeFileSync(join(scratch, 'server.sh'), 'set -e\n' + snippets('server.md', 'sh', 4).join('\n'));

  run(node, [resolve(root, 'node_modules/typescript/bin/tsc'), '--noEmit', '--strict',
    '--module', 'nodenext', '--target', 'es2024', '--types', 'node', '--skipLibCheck', 'engine.ts', 'script-task.ts', 'run-workflow.ts'], scratch);
  run(node, ['engine.ts'], scratch);
  run(node, ['script-task.ts'], scratch);
  await checkServer();
  await checkParallelReviewTutorial();
  await checkJavaScriptVotes();
  await checkDeadlineTutorial(scratch);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
console.log('Pinned sources, generated reference, verification commands, the quickstart, tutorial fixtures, deadline recovery, parallel reviews, and Script Tasks passed.');

async function checkServer() {
  return withServer('apps/server/dist/cli.js', demoServer, async (origin) => {
    const env = { ...process.env, GETRIEBE_DEMO_PORT: origin.port };
    run(node, [resolve(cases, 'run-workflow.ts'), 'order'], root, env);
    run('sh', ['server.sh'], scratch, env);
    await checkTutorial(origin, env);
  });
}

async function checkParallelReviewTutorial() {
  return withServer('apps/server/dist/cli.js', demoServer, async (origin) => {
    const env = { ...process.env, GETRIEBE_DEMO_PORT: origin.port };
    const helper = resolve(cases, 'run-workflow.ts');
    run(node, [helper, 'parallel-review', 'prepare'], root, env);
    const { request, headers } = await demoSession(origin);
    const body = readFileSync(resolve(cases, combinedOrder), 'utf8');
    const deployed = await request('/deployments', { headers, method: 'POST', body });
    assert.equal(deployed.status, 201, await deployed.text());
    for (const scenario of ['approve', 'revise']) run(node, [helper, 'parallel-review', scenario], root, env);
  });
}

async function checkJavaScriptVotes() {
  const body = readFileSync(resolve(cases, javascriptVotes), 'utf8');
  await withServer('apps/server/dist/cli.js', demoServer, async (origin) => {
    const { request, headers } = await demoSession(origin);
    const response = await request('/model-validations', { method: 'POST', headers, body });
    assert.equal(response.status, 200, await response.clone().text());
    const report = await response.json() as { deployable: boolean; diagnostics: { code: string; elementId?: string }[] };
    assert.equal(report.deployable, false);
    assert.ok(report.diagnostics.some(({ code, elementId }) => code === 'missing-capability' && elementId === 'evaluateVotes'));
  });

  await withServer('apps/server/dist/cli.js', { ...demoServer, GETRIEBE_JAVASCRIPT_SCRIPT_TASKS: 'true' }, async (origin) => {
    const admin = await demoSession(origin);
    const requester = await demoSession(origin, 'requester');
    async function deploy(source: string) {
      const response = await admin.request('/deployments', { method: 'POST', headers: admin.headers, body: source });
      assert.equal(response.status, 201, await response.clone().text());
      return await response.json() as { modelId: string; versionId: string };
    }

    async function inspect(version: { modelId: string; versionId: string }, reviewVotes: readonly boolean[]) {
      const started = await requester.request('/models/' + version.modelId + '/instances', {
        method: 'POST',
        headers: { ...requester.headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ versionId: version.versionId, data: { reviewVotes } }),
      });
      assert.equal(started.status, 201, await started.clone().text());
      const { id } = await started.json() as { id: string };
      const response = await requester.request('/instances/' + id, { headers: { Cookie: requester.headers.Cookie } });
      assert.equal(response.status, 200, await response.clone().text());
      const result = await response.json() as {
        status: string; versionId: string; data: { approved?: boolean };
        issues: readonly { type: string; bpmnElementId?: string }[];
      };
      assert.equal(result.versionId, version.versionId);
      return result;
    }

    const published = await deploy(body);
    const invalid = await deploy(body.replace('return inputs.reviewVotes.every(vote => vote === true);', 'return "yes";'));
    assert.equal(published.modelId, invalid.modelId);
    assert.notEqual(published.versionId, invalid.versionId);
    for (const [votes, approved] of [[[true, true], true], [[true, false], false]] as const) {
      const result = await inspect(published, votes);
      assert.equal(result.status, 'completed');
      assert.equal(result.data.approved, approved);
      assert.deepEqual(result.issues, []);
    }
    const failed = await inspect(invalid, [true]);
    assert.equal(failed.status, 'active');
    assert.equal(failed.data.approved, undefined);
    assert.deepEqual(
      failed.issues.map(({ type, bpmnElementId }) => [type.split('/').at(-1), bpmnElementId]),
      [['script-task-error', 'evaluateVotes']],
    );
  });
}

async function withServer<A>(entryPoint: string, env: NodeJS.ProcessEnv, check: (origin: URL) => Promise<A>) {
  const server = spawn(node, [entryPoint], {
    cwd: engine,
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const exited = new Promise<number | null>((done, fail) => {
    server.once('error', fail);
    server.once('close', done);
  });
  const endpoint = Promise.withResolvers<URL>();
  const output = createInterface({ input: server.stdout });
  output.on('line', (line) => {
    const match = /\b(http:\/\/127\.0\.0\.1:\d+)\s*$/.exec(line);
    if (match?.[1]) endpoint.resolve(new URL(match[1]));
  });

  try {
    const origin = await Promise.race([
      endpoint.promise,
      exited.then((code) => { throw new Error('Example server stopped before readiness: ' + code); }),
      delay(10_000, undefined, { ref: false }).then(() => { throw new Error('Example server did not start.'); }),
    ]);
    return await check(origin);
  } finally {
    output.close();
    if (server.exitCode === null && server.signalCode === null) server.kill('SIGTERM');
    await Promise.race([
      exited,
      delay(5_000, undefined, { ref: false }).then(async () => {
        server.kill('SIGKILL');
        await exited;
      }),
    ]);
  }
}

async function demoSession(origin: URL, username = 'admin') {
  async function request(path: string, init?: RequestInit) {
    return fetch(new URL('/api/v1' + path, origin), { ...init, signal: AbortSignal.timeout(5_000) });
  }

  function sessionCookie(response: Response): string {
    const cookie = response.headers.get('Set-Cookie')?.split(';')[0];
    assert.ok(cookie, 'The server must issue a session cookie.');
    return cookie;
  }

  const handshake = await request('/session/csrf');
  assert.equal(handshake.status, 200);
  const { csrfToken: initial } = await handshake.json() as { csrfToken: string };
  const login = await request('/login', {
    method: 'POST',
    headers: { Cookie: sessionCookie(handshake), 'X-CSRF-Token': initial, 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password: username }),
  });
  assert.equal(login.status, 200);
  const Cookie = sessionCookie(login);
  const session = await request('/session/csrf', { headers: { Cookie } });
  assert.equal(session.status, 200);
  const { csrfToken } = await session.json() as { csrfToken: string };
  const headers = { Cookie, 'X-CSRF-Token': csrfToken, 'Content-Type': 'application/xml' };
  return { request, headers };
}

async function checkTutorial(origin: URL, env: NodeJS.ProcessEnv) {
  const { request, headers } = await demoSession(origin);

  const scenarios = {
    linear: [[]],
    choice: [['summary'], ['detailed']],
    parallel: [['summary', 'references-first'], ['detailed', 'file-first']],
    service: [['detailed', 'file-first']],
  };
  for (const [stage, variants] of Object.entries(scenarios)) {
    const body = readFileSync(resolve(cases, 'document-review-' + stage + '.bpmn'), 'utf8');
    const deployment = await request('/deployments', { headers, method: 'POST', body });
    assert.equal(deployment.status, 201, await deployment.text());
    for (const variantsArgs of variants) {
      run(node, [resolve(cases, 'run-workflow.ts'), 'tutorial', stage, ...variantsArgs], root, env);
    }
  }

  const body = readFileSync(resolve(cases, 'blocked-join.bpmn'), 'utf8');
  const result = await request('/model-validations', { headers, method: 'POST', body });
  assert.equal(result.status, 200);
  const report = await result.json() as { deployable: boolean; diagnostics: { code: string }[] };
  assert.equal(report.deployable, false);
  assert.ok(report.diagnostics.some(({ code }) => code === 'unmatched-gateway'));
  const rejected = await request('/deployments', { headers, method: 'POST', body });
  assert.equal(rejected.status, 422);
}

async function checkDeadlineTutorial(scratch: string) {
  const now = 1_800_000_000_000;
  const clock = resolve(scratch, 'clock');
  const helper = resolve(cases, 'run-workflow.ts');
  const server = 'apps/server/test-support/deadline-browser-server.ts';
  const settings = {
    GETRIEBE_TEST_SERVER_PORT: '0',
    GETRIEBE_TEST_CLOCK_FILE: clock,
    GETRIEBE_TEST_SQLITE_PATH: resolve(scratch, 'deadlines.sqlite'),
  };
  writeFileSync(clock, String(now));
  const ids = await withServer(server, settings, async (origin) => {
    const env = { ...process.env, GETRIEBE_DEMO_PORT: origin.port };
    run(node, [helper, 'deadline', 'prepare'], root, env);
    const { request, headers } = await demoSession(origin);
    for (const file of ['order-approval-with-deadline.bpmn', 'order-approval-deadline-demo.bpmn']) {
      const body = readFileSync(resolve(cases, file), 'utf8');
      const deployed = await request('/deployments', { headers, method: 'POST', body });
      assert.equal(deployed.status, 201, await deployed.text());
    }
    run(node, [helper, 'deadline', 'normal'], root, env);
    const output = execFileSync(node, [helper, 'deadline', 'wait'], {
      cwd: root, env, encoding: 'utf8', timeout: 10_000,
    });
    process.stdout.write(output);
    const match = /^Resume with: node run-workflow\.ts deadline resume ([\da-f-]+) ([\da-f-]+)$/m.exec(output);
    assert.ok(match?.[1] && match[2], 'Expected the waiting instance and task IDs.');
    return [match[1], match[2]];
  });
  writeFileSync(clock, String(now + 60_000));
  await withServer(server, settings, async (origin) => {
    run(node, [helper, 'deadline', 'resume', ...ids], root, {
      ...process.env, GETRIEBE_DEMO_PORT: origin.port,
    });
  });
}
