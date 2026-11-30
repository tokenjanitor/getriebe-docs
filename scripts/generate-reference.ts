import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
import revisions from '../reference-source.json' with { type: 'json' };

const root = fileURLToPath(new URL('../', import.meta.url));
const [enginePath, mode, ...extra] = process.argv.slice(2);
if (!enginePath || extra.length || (mode && mode !== '--check')) {
  throw new Error('Usage: node scripts/generate-reference.ts ENGINE_SOURCE [--check]');
}
const check = mode === '--check';
const docs = 'src/content/docs/reference';
const engine = resolve(enginePath);
const section = {
  workflow: 'Execute workflow definitions and snapshot running instances.',
  petri: 'Inspect and fire Petri nets with explicit token bindings.',
  bpmn: 'Import BPMN into Getriebe’s workflow model and inspect import diagnostics.',
  'model-check': 'Analyse supported model behaviour with bounded exploration.',
  'process-values': 'Represent and validate scalar process data and typed values.',
  expressions: 'Compile and evaluate expressions over typed process data.',
  resource: 'Evaluate role and membership rules at the resource boundary.',
  persistence: 'Connect the storage adapters and their transaction interfaces.',
  'http-client': 'Call the same-origin worklist and session API from a browser host.',
  worklist: 'Embed the React worklist in an application that owns the session.',
  server: 'Compose an Effect server and register Service Task handlers and connectors.',
} as const;

function requireRevision(checkout: string, revision: string) {
  const current = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: checkout, encoding: 'utf8' }).trim();
  if (current !== revision) throw new Error('Expected source ' + revision + ', found ' + current);
  execFileSync('git', ['diff', '--exit-code', '--quiet', 'HEAD'], { cwd: checkout });
}

requireRevision(engine, revisions.engine);

type PackageSource = {
  name: string;
  exports: { '.': { types: string; import: string } } & Record<string, unknown>;
};

const targets = Object.entries(section).map(([slug, description]) => {
  const packageRoot = slug === 'http-client' || slug === 'worklist' ? 'client/packages' : 'packages';
  const directory = resolve(engine, slug === 'server' ? 'apps/server' : packageRoot + '/' + slug);
  const pkg = JSON.parse(readFileSync(resolve(directory, 'package.json'), 'utf8')) as PackageSource;
  return {
    slug,
    description,
    pkg,
    directory,
    path: resolve(directory, pkg.exports['.'].types),
    revision: revisions.engine,
  };
});

const program = ts.createProgram(targets.map(({ path }) => path), {
  module: ts.ModuleKind.NodeNext,
  target: ts.ScriptTarget.ESNext,
  skipLibCheck: true,
  noEmit: true,
});
const checker = program.getTypeChecker();

function markdown(title: string, description: string, body: string) {
  return [
    '---',
    'title: ' + JSON.stringify(title),
    'description: ' + JSON.stringify(description),
    '---',
    '',
    '<!-- Generated from the pinned source. See the documentation README. -->',
    '',
    body.trimEnd(),
    '',
  ].join('\n');
}

const outputs = new Map<string, string>();
for (const target of targets) {
  const source = program.getSourceFile(target.path);
  const moduleSymbol = source && checker.getSymbolAtLocation(source);
  if (!moduleSymbol) throw new Error('Build the declarations for ' + target.pkg.name + ' before generating its reference.');

  const symbols = checker.getExportsOfModule(moduleSymbol).sort((a, b) => a.name.localeCompare(b.name, 'en'));
  if (!symbols.length) throw new Error('No exported declarations for ' + target.pkg.name);
  const lines = [target.description, '', 'Source revision `' + target.revision + '`.', ''];
  const subpaths = Object.keys(target.pkg.exports).filter((path) => path !== '.');
  if (subpaths.length) {
    lines.push('Additional import paths:', '', ...subpaths.map((path) => '- `' + target.pkg.name + path.slice(1) + '`'), '');
  }

  for (const symbol of symbols) {
    if (target.slug === 'server' && symbol.name === 'getriebeApi') {
      lines.push(
        '## getriebeApi',
        '',
        'The typed Effect HTTP API value for `HttpApiClient.make`. See the',
        '[HTTP operation and schema reference](/reference/server/) for its groups and endpoints.',
        '',
      );
      continue;
    }
    const declaration = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const signatures = declaration.declarations?.map((node) => {
      const statement = ts.isVariableDeclaration(node) ? node.parent.parent : node;
      return statement.getText().replace(/^\s*#private;\r?\n/gm, '');
    });
    if (!signatures?.length) throw new Error('Could not resolve the declaration of ' + symbol.name + ' in ' + target.pkg.name);
    const description = ts.displayPartsToString(declaration.getDocumentationComment(checker)).trim();
    lines.push('## ' + symbol.name, '');
    if (description) lines.push(description, '');
    lines.push('```ts', ...signatures, '```', '');
  }

  outputs.set(docs + '/libraries/' + target.slug + '.md', markdown(target.pkg.name, target.description, lines.join('\n')));
}

type Operation = {
  summary?: string;
  operationId?: string;
  tags?: string[];
  responses?: Record<string, unknown>;
};
type OpenApi = { openapi: string; paths: Record<string, Record<string, Operation>> };
const server = targets.find(({ slug }) => slug === 'server');
if (!server) throw new Error('Missing server declaration target');
const moduleUrl = pathToFileURL(resolve(server.directory, server.pkg.exports['.'].import)).href;
const serverModule = await import(moduleUrl) as { getriebeOpenApi(): OpenApi };
const spec = serverModule.getriebeOpenApi();
if (!spec.openapi.startsWith('3.') || !Object.keys(spec.paths).length) {
  throw new Error('Expected a populated OpenAPI 3 document');
}
outputs.set('public/reference/getriebe.openapi.json', JSON.stringify(spec, null, 2) + '\n');

const groupLabels: Record<string, string> = {
  adminOperations: 'Administrative operations',
  adminProblems: 'Open process problems',
  administration: 'Accounts and roles',
  health: 'Readiness',
  instances: 'Process instances',
  models: 'Models and deployments',
  messages: 'Messages',
  messageDispatches: 'Message dispatches',
  serviceTasks: 'Service Tasks',
  session: 'Sessions',
  worklist: 'Worklist and User Tasks',
};
const groups = new Map<string, string[]>();
const methods = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace']);
for (const [path, operations] of Object.entries(spec.paths).sort(([a], [b]) => a.localeCompare(b, 'en'))) {
  for (const [method, operation] of Object.entries(operations)) {
    if (!methods.has(method)) continue;
    const group = operation.tags?.[0] ?? 'Operations';
    const rows = groups.get(group) ?? [];
    const summary = (operation.summary ?? operation.operationId ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ');
    const codes = Object.keys(operation.responses ?? {}).join(', ');
    rows.push('| `' + method.toUpperCase() + ' ' + path + '` | ' + summary + ' | ' + codes + ' |');
    groups.set(group, rows);
  }
}
const api = [
  'This reference lists the Effect server operations at source revision `' + revisions.engine + '`.',
  '',
  '[Browse the complete OpenAPI reference](/reference/server/openapi/) for parameters, request and response schemas, and payload examples.',
  'You can also [download the OpenAPI JSON](/reference/getriebe.openapi.json).',
  '',
  'See the [HTTP session contract](/specification/http-session/) and the',
  '[server integration guide](/guides/integration/server/) for session and CSRF handling.',
  '',
];
for (const [group, rows] of groups) {
  api.push('## ' + (groupLabels[group] ?? group), '', '| Method and path | Operation | Response status |', '| --- | --- | --- |', ...rows, '');
  if (group === 'models') {
    api.push(
      '### BPMN and XSD bundles',
      '',
      'For a model with local schema Imports, send application/json with the XML in `bpmn` and the local XSD texts in `schemaFiles`, keyed by Import location. A BPMN-only request can use application/xml. The schema-files operation returns the XSD files attached to the published version.',
      '',
      '### Call Activity versions and history',
      '',
      'The capability endpoint advertises `call-activity`. The expanded BPMN `calledElement` and its Import namespace identify the target model series. Preflight and deployment select the newest startable version and compare its required input and output ports with the call.',
      '',
      '`GET /api/v1/model-versions/{versionId}` exposes `processInterface` for a target with declared ports, and `callBindings` for a caller. Each binding contains `callActivityId` and `targetVersionId`. Redeploying identical caller XML can select a different target version. Archiving a target prevents direct starts and new bindings. Existing caller versions retain their recorded targets.',
      '',
      'The validation report includes `behaviorTargetVersionIds` when it examines a bound chain. Behavioral checks report search limits and can identify the model version and scope of a counterexample. Reference and port diagnostics identify the affected Call Activity.',
      '',
      '`GET /api/v1/instances/{instanceId}` includes `callHistory` for authorized readers. The `executionId` stays the same from `started` to `returned` or `withdrawn`. A nested call may also have a `parentExecutionId`. Called tasks carry the root instance ID, their own model `versionId`, and a scope path whose call entries include `targetVersionId`. An incomplete or invalid result appears as `invalid-call-output`.',
      '',
      'See [Call Activity modeling](/guides/modeling/#reuse-a-process-with-a-call-activity) and the [execution contract](/specification/mvp/#wf-015--call-activity).',
      '',
    );
  }
  if (group === 'messages') {
    api.push(
      'Authenticate using the sending account and its exact message type grant. Send `message: { namespace, id }`, `messageId`, and a JSON object `payload`. Use JSON strings for long and decimal fields. An identical retry returns the original receipt with its current state.',
      '',
      'A receipt identifies the instance and published version. States are `started`, `buffered`, `consumed`, `late` and `cancelled`. Reading a receipt requires the original sender and a current grant.',
      '',
      'The server reports `message-forbidden` (403), `message-start-not-found` or `unknown-message-correlation` (404), `message-delivery-conflict`, `confirmation-already-received` or `message-correlation-closed` (409), and `invalid-message-payload` (422).',
      '',
      'Follow the [purchase order walkthrough](/guides/integration/purchase-orders/) or read the [delivery contract](/specification/mvp/#api-005--message-delivery-and-receipt).',
      '',
    );
  }
  if (group === 'messageDispatches') {
    api.push(
      'These administrative operations require an active administrator session. Retry a confirmed failure with its original outgoing ID, or submit an independently obtained transport reference for the adapter to verify an unknown outcome.',
      '',
      'See the [dispatch reconciliation contract](/specification/http-admin-problems/#uncertain-message-dispatch).',
      '',
    );
  }
  if (group === 'adminProblems') {
    api.push(
      'An unhandled BPMN Error creates one open workflow problem. Its `modeledError` carries the error code, published source event and version, occurrence time and active execution path.',
      '[Administrative problem contract](/specification/http-admin-problems/#unhandled-bpmn-error).',
      '',
    );
  }
  if (group === 'adminOperations') {
    api.push(
      'The administrative instance execution response includes the committed `modeledErrors` history, when present.',
      '[Read BPMN Error history](/guides/administration/#read-bpmn-error-history).',
      '',
    );
  }
  if (group === 'serviceTasks') {
    api.push(
      'When a Sub-Process is withdrawn, remaining Service Task attempts in it are visible as `withdrawn` to authorized readers.',
      'Their audit identifies a timer or Error Boundary Event, a Terminate End Event, or the source Error End Event through `boundaryEventId`, `terminateEventId` or `errorEventId`. An already-started handler may still act externally.',
      'Only a current attempt in an active scope can publish a result. Pending scope timers are read from durable storage at restart.',
      'See the [scope deadline contract](/specification/mvp/#wf-014--intermediate-waits-and-sub-process-withdrawal).',
      '',
    );
  }
  if (group === 'worklist') {
    api.push(
      'Worklist `dueAt` reflects the earliest active interrupting deadline that can withdraw a task.',
      'Authorized historical reads keep the withdrawn task and its audit event. The outer timeout task shows its own effective deadline.',
      'See the [HTTP task deadline contract](/specification/http-task-assignment/#task-deadlines).',
      '',
    );
  }
  if (group === 'instances') {
    api.push(
      'An authorized instance detail includes `decisionHistory` after its first committed Business Rule Task decision.',
      'Each entry contains `executionId`, `bpmnElementId`, `decisionTableId`, `ruleId`, `at` and, for a nested task, `scopePath`.',
      'The instance’s `versionId` identifies the published BPMN document and table. The server stores each decision with its bound output and workflow continuation.',
      '',
      'A missing or invalid runtime input produces an `invalid-decision-input` issue at the task and leaves its outgoing step inactive.',
      'Model validation reports table and binding errors before deployment.',
      '[Business Rule Task contract](/specification/mvp/#wf-012--business-rule-task).',
      '',
      '### One-shot reminder history',
      '',
      'The Effect server advertises `non-interrupting-boundary-timer`. Once a non-interrupting Boundary Timer has fired, the authorized instance detail includes `reminderHistory`.',
      'Each entry contains the Boundary Event ID (`bpmnElementId`), task activation (`activityId`), model `versionId`, `dueAt`, `firedAt` and `scopePath` for nested work.',
      'The path and history commit together. The Worklist continues to display the earliest active interrupting deadline.',
      '[One-shot reminder contract](/specification/mvp/#wf-020--one-shot-user-task-reminder).',
      '',
      '### BPMN Error history and terminal status',
      '',
      'The server advertises `bpmn-error`. Validation associates invalid Error references, codes, payloads and attachments with their BPMN event. A potential error-code mismatch can be deployed.',
      '',
      'The authorized instance detail includes `modeledErrors` after the first modeled throw. Each entry contains `at`, `errorCode`, `source` (BPMN element and version), the active `scopePath` if present, and `handler` when caught. A Service Task source adds `serviceExecutionId` and `serviceAttemptId`. The handler records the Error Boundary Event, its version and either `callExecutionId` or `serviceActivityId`. The history retains an entry after the surrounding tasks or instance have completed.',
      '',
      'An unhandled Error gives the instance terminal status `failed`. Instance listing accepts `status=failed`. An interrupted call contributes no regular result.',
      'An accepted Service Task fault has state `faulted` and a `faultCode` in the attempt view. The server commits the attempt and the selected Error branch or failed instance together. Only success writes regular Service Task outputs.',
      'The server advertises `service-operation` for native BPMN Operation bindings and `http-service-fault` with the version 1 HTTP connector. See the [delivery reservation walkthrough](/guides/integration/connectors/#reserve-a-delivery-slot).',
      '[BPMN Error execution contract](/specification/mvp/#wf-016--explicit-bpmn-errors-in-calls).',
      '',
    );
  }
}
api.push(
  '## Script Tasks',
  '',
  'The server advertises `script-task-expression` for the Getriebe dialect.',
  'Set `GETRIEBE_JAVASCRIPT_SCRIPT_TASKS=true` to enable `script-task-javascript` and accept `text/javascript` models.',
  'Set `GETRIEBE_JAVASCRIPT_SCRIPT_TIMEOUT_MS` to configure JavaScript execution time. The default is 100 ms.',
  'When composing with `makeServer`, supply `javascriptScripts: { timeoutMs: 100 }`.',
  '',
  'Preflight reports an unavailable language, invalid script syntax or invalid port binding at the BPMN task.',
  'An evaluation failure appears in the instance detail and administrative problem list with a problem type URI ending in `/script-task-error`.',
  'The server applies a successful typed output and its continuation in the same transaction, using the instance’s deployed version.',
  '',
  'Enable JavaScript only for models approved as application code.',
  'See [Script Task modeling](/guides/modeling/#evaluate-a-script-task) and the [execution contract](/specification/mvp/#wf-013--script-task).',
  '',
);
outputs.set(docs + '/server.md', markdown('Server HTTP API', 'Operations and OpenAPI schemas for the Getriebe Effect server.', api.join('\n')));

const hashes = Object.fromEntries([...outputs].map(([file, contents]) => [
  file, createHash('sha256').update(contents).digest('hex'),
]));
outputs.set('reference-snapshot.json', JSON.stringify({ revisions, hashes }, null, 2) + '\n');

for (const [file, contents] of outputs) {
  const destination = resolve(root, file);
  if (check) {
    if (readFileSync(destination, 'utf8') !== contents) throw new Error('Generated reference differs in ' + file);
  } else {
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, contents);
  }
}
console.log((check ? 'Verified ' : 'Generated ') + outputs.size + ' reference files.');
