---
title: Workflow execution
description: Understand model versions, workflow state, activities, and process progress.
sidebar:
  order: 2
---

A workflow model describes how work proceeds. A model version fixes the
definition used by an instance. Each instance keeps its own active
activities, process data, and execution history.

## What makes progress

A sequence flow leads to the next activity. A gateway can select a route,
enable multiple branches, or join arrivals. The
[BPMN patterns](/concepts/patterns/) use tokens to show where the instance
can proceed. Tokens represent control flow. Process fields hold the values
that a condition or activity may need.

A User Task waits for a person to complete a specific occurrence of work.
On the server, a task might be offered to a role or assigned directly to
an account. A Service Task waits for a handler result. Multiple branches
can hold active work at the same time. One branch can reach its end while
another still has an active task.

## What the server keeps

The server stores the model version, workflow progress, task state,
and accepted process data and history. An already-started process keeps
its version when another is deployed. An orderly restart can reopen
committed state. Sessions are held separately and need a new login after
restart. See the [persistence contracts](/specification/mvp/#persistence)
and [server evidence](/specification/evidence/#current-typescript-server)
for the scope of those guarantees and checks.

## When a process waits

A waiting process can still have a path to completion. A reviewer can
finish a User Task, a handler can return, or another branch can reach
a join. A deadlocked marking has no enabled transitions and is distinct
from successful completion. For a concrete mismatch, try the
[blocked join](/concepts/patterns/#blocked-join).

Continue to [Petri nets and soundness](/concepts/petri-nets/) for the
formal account of marking and progress.
