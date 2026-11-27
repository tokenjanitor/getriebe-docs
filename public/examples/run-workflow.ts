import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';

const port = Number(process.env.GETRIEBE_DEMO_PORT ?? '3000');
if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error('GETRIEBE_DEMO_PORT must be a TCP port number.');
}
const origin = 'http://127.0.0.1:' + port;
type DemoUser = 'requester' | 'reviewer';

async function send(path: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(origin + '/api/v1' + path, {
    ...init,
    redirect: 'error',
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error(path + ' returned ' + response.status + ': ' + await response.text());
  return response;
}

async function read<T>(response: Response): Promise<T> {
  return await response.json() as T;
}

function cookieFrom(response: Response): string {
  const cookie = response.headers.get('Set-Cookie')?.split(';')[0];
  assert.ok(cookie, 'Expected a session cookie');
  return cookie;
}

async function signIn(username: DemoUser) {
  const handshake = await send('/session/csrf');
  const anonymous = await read<{ csrfToken: string }>(handshake);
  const login = await send('/login', {
    method: 'POST',
    headers: {
      Cookie: cookieFrom(handshake),
      'X-CSRF-Token': anonymous.csrfToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password: username }),
  });
  const Cookie = cookieFrom(login);
  const { csrfToken } = await read<{ csrfToken: string }>(
    await send('/session/csrf', { headers: { Cookie } }),
  );

  return {
    async get<T>(path: string): Promise<T> {
      return read<T>(await send(path, { headers: { Cookie } }));
    },
    async post(path: string, data?: object): Promise<Response> {
      const headers = new Headers({ Cookie, 'X-CSRF-Token': csrfToken });
      if (data) headers.set('Content-Type', 'application/json');
      return send(path, { method: 'POST', headers, body: data ? JSON.stringify(data) : undefined });
    },
  };
}

type Client = Awaited<ReturnType<typeof signIn>>;
type Instance = { id: string; status: string; data: Record<string, unknown> };
type Model = { id: string; bpmnIdentity: { processId: string }; defaultVersionId: string };
type Task = { id: string; bpmnElementId: string; currentAttempt: { id: string; inputs: Record<string, unknown> } };

async function start(client: Client, processId: string, data: object): Promise<Instance> {
  const { items } = await client.get<{ items: Model[] }>('/models');
  const model = items.find(({ bpmnIdentity }) => bpmnIdentity.processId === processId);
  assert.ok(model?.defaultVersionId, 'No startable version of ' + processId);
  const instance = await read<Instance>(await client.post('/models/' + model.id + '/instances', {
    versionId: model.defaultVersionId,
    data,
  }));
  console.log('Started', processId, instance.id);
  return instance;
}

async function complete(client: Client, instance: Instance, element: string, result: object = {}) {
  const { items } = await client.get<{ items: Task[] }>('/worklist?instanceId=' + instance.id);
  const task = items.find(({ bpmnElementId }) => bpmnElementId === element);
  assert.ok(task, 'Expected ' + element + ' on the reviewer worklist');
  await client.post('/tasks/' + task.id + '/claim');
  const claimed = await client.get<Task>('/tasks/' + task.id);
  console.log('Claimed', element, 'with inputs', claimed.currentAttempt.inputs);
  await client.post('/tasks/' + task.id + '/complete', { attemptId: claimed.currentAttempt.id, result });
  console.log('Completed', element);
}

async function status(client: Client, instance: Instance): Promise<Instance> {
  return client.get<Instance>('/instances/' + instance.id);
}

async function finish(client: Client, instance: Instance): Promise<Instance> {
  for (let retry = 0; retry < 30; retry++) {
    const current = await status(client, instance);
    if (current.status === 'completed') {
      console.log('Process completed with data', JSON.stringify(current.data));
      return current;
    }
    await sleep(100);
  }
  throw new Error('The process did not complete: ' + instance.id);
}

const stages = ['linear', 'choice', 'parallel', 'service'] as const;
type Stage = typeof stages[number];

async function tutorial(requester: Client, reviewer: Client, stage: Stage, detailed: boolean, fileFirst: boolean) {
  const data = stage === 'linear' ? {} : { detailed, ...(stage === 'service' ? { amount: '125.50' } : {}) };
  const instance = await start(requester, 'documentReview', data);
  await complete(reviewer, instance, stage === 'linear' || !detailed ? 'reviewSummary' : 'reviewFull');
  if (stage === 'parallel' || stage === 'service') {
    const [first, second] = fileFirst ? ['fileDocument', 'checkReferences'] : ['checkReferences', 'fileDocument'];
    await complete(reviewer, instance, first);
    assert.equal((await status(requester, instance)).status, 'active');
    console.log('The join is waiting for', second);
    await complete(reviewer, instance, second);
  }
  const completed = await finish(requester, instance);
  if (stage === 'service') assert.equal(completed.data.eligible, true);
}

async function main() {
  const [command = 'order', stage, route = 'summary', order = 'references-first', ...extra] = process.argv.slice(2);
  const selected = stages.find((value) => value === stage);
  const validTutorial = command === 'tutorial' && selected &&
    ['summary', 'detailed'].includes(route) && ['references-first', 'file-first'].includes(order);
  if (extra.length || !(validTutorial || (command === 'order' && stage === undefined))) {
    throw new Error('Usage: node run-workflow.ts order | tutorial <linear|choice|parallel|service> [summary|detailed] [references-first|file-first]');
  }

  const ready = await read<{ ready: boolean }>(await send('/health/ready'));
  assert.equal(ready.ready, true);
  const requester = await signIn('requester');
  const reviewer = await signIn('reviewer');
  try {
    if (command === 'order') {
      const { user } = await requester.get<{ user: { id: string } }>('/profile');
      const instance = await start(requester, 'orderApproval', { amount: '125.50', requesterId: user.id });
      await complete(reviewer, instance, 'reviewOrder', { approved: true });
      assert.equal((await finish(requester, instance)).data.approved, true);
    } else {
      assert.ok(selected);
      await tutorial(requester, reviewer, selected, route === 'detailed', order === 'file-first');
    }
  } finally {
    await Promise.allSettled([requester.post('/logout'), reviewer.post('/logout')]);
  }
}

await main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
