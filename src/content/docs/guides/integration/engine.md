---
title: Embed the TypeScript engine
description: Run a workflow in TypeScript and restore its state from a snapshot.
sidebar:
  order: 2
---

Use `@getriebe/workflow` when your application will own persistence,
identity, and the execution of human and service work. The engine accepts a
typed workflow definition and advances an instance against that definition.

## Set up the example

Use Node.js 26.13.1 and pnpm 12.23.0 with the Getriebe TypeScript source
distribution. From its root run:

```sh
pnpm install --frozen-lockfile
pnpm -r --filter @getriebe/workflow... build
```

Save the example as `example.ts` inside `packages/workflow/`. This package
directory resolves its own exported API. In a separate application, add
`@getriebe/workflow` as an explicit dependency from the same distribution.

```ts
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, rmdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Workflow, type WorkflowDefinition } from "@getriebe/workflow";

const definition: WorkflowDefinition = {
  id: "register-document",
  nodes: [
    { id: "start", kind: "start" },
    { id: "review", kind: "userTask" },
    { id: "registered", kind: "end" },
  ],
  flows: [
    { id: "begin", source: "start", target: "review" },
    { id: "finish", source: "review", target: "registered" },
  ],
};

const before = new Workflow(definition);
const started = before.advance(before.start()).instance;
const waiting = before.advance(started);
const occurrence = waiting.activatedActivity;
assert.ok(occurrence && occurrence.kind === "userTask");
console.log("Waiting for", occurrence.nodeId);

const directory = await mkdtemp(join(tmpdir(), "getriebe-engine-"));
const file = join(directory, "snapshot.json");
try {
  await writeFile(file, waiting.instance.snapshot());

  const after = new Workflow(definition);
  const restored = after.restore(await readFile(file, "utf8"));
  assert.equal(restored.activities[0]?.id, occurrence.id);

  // The embedding application has recorded the reviewer's decision.
  const resumed = after.completeActivity(restored, occurrence.id).instance;
  const result = after.advance(resumed).instance;
  assert.equal(result.status, "completed");
  assert.deepEqual(result.reachedEnds, ["registered"]);
  console.log("Reached", result.reachedEnds.join(", "));
} finally {
  await rm(file, { force: true });
  await rmdir(directory);
}
```

Run `node packages/workflow/example.ts` from the workspace root. Expect
`Waiting for review` followed by `Reached registered`.

## Carry the model version with the snapshot

`advance` returns the next immutable instance. The User Task activation
carries an occurrence ID. The embedding can record an action and use that
ID to complete the exact occurrence, including when a loop re-enters the
same task. A snapshot also retains active occurrence IDs.

Treat snapshots as opaque and retain the identity of the exact model
definition and application release used to create each one. When storing a
workflow in an application, commit its snapshot, task and process data, and
audit records consistently. The example stores only the snapshot and
removes it when done. Read the
[embedded-execution contract](/specification/mvp/#wf-001--embedded-execution)
and [persistence contracts](/specification/mvp/#persistence) for those
boundaries.

Find the declarations in the [workflow package reference](/reference/libraries/workflow/).

## Run a User Task deadline

The embedding supplies UTC epoch milliseconds when `advance` activates
timed work. Use the returned `nextTimer` to schedule a wake-up. Pass the
current time and the intended activation ID to `fireDueTimer`. After firing,
call `advance` to continue along the timeout flow. This example uses the
imports from the first example and a clock you can set explicitly.

```ts
const timed = new Workflow({
  id: "timed-review",
  nodes: [
    { id: "start", kind: "start" },
    { id: "review", kind: "userTask" },
    { id: "deadline", kind: "boundaryTimer", attachedTo: "review", durationMs: 500 },
    { id: "accepted", kind: "end" },
    { id: "expired", kind: "end" },
  ],
  flows: [
    { id: "begin", source: "start", target: "review" },
    { id: "normal", source: "review", target: "accepted" },
    { id: "timeout", source: "deadline", target: "expired" },
  ],
});

const now = 1_800_000_000_000;
const beforeReview = timed.advance(timed.start()).instance;
const pending = timed.advance(beforeReview, {}, { now }).instance;
const restored = timed.restore(pending.snapshot());
const deadline = restored.nextTimer;
assert.ok(deadline);
assert.equal(deadline.dueAt, now + 500);
assert.equal(timed.fireDueTimer(restored, deadline.dueAt - 1).status, "ignored");

const fired = timed.fireDueTimer(restored, deadline.dueAt, deadline.activityId);
assert.equal(fired.status, "fired");
assert.deepEqual(timed.advance(fired.instance).instance.reachedEnds, ["expired"]);
```

Use one transaction or serialized command path for completion and
interruption. Read the current committed snapshot before deciding either
operation. An early or stale timer leaves the instance unchanged.
[The deadline contract](/specification/mvp/#wf-009--interrupting-user-task-deadline)
defines the time range and race semantics.
