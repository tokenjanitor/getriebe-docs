---
title: "@getriebe/workflow"
description: "Execute workflow definitions and snapshot running instances."
---

<!-- Generated from the pinned source. See the documentation README. -->

Execute workflow definitions and snapshot running instances.

Source revision `03561f50d8b5ac79232d6500b3e3d8a958097abd`.

## ActivityLoop

```ts
export interface ActivityLoop {
    readonly condition: WorkflowExpression;
    readonly testBefore: boolean;
    readonly maximum?: number;
}
```

## ParallelMultiInstance

```ts
export interface ParallelMultiInstance {
    readonly inputField: string;
    readonly outputField: string;
    readonly roleByItem: Readonly<Record<string, string>>;
}
```

## SequenceFlow

```ts
export interface SequenceFlow {
    readonly id: string;
    readonly source: string;
    readonly target: string;
    readonly condition?: WorkflowExpression;
}
```

## Workflow

```ts
export declare class Workflow {
    constructor(definition: WorkflowDefinition);
    start(): WorkflowInstance;
    advance(instance: WorkflowInstance, rootData?: ProcessData, options?: {
        readonly now?: number;
    }): WorkflowAdvance;
    writeScopeData(instance: WorkflowInstance, executionId: string, updates: ProcessData): WorkflowInstance;
    completeActivity(instance: WorkflowInstance, id: string, result?: boolean): WorkflowAdvance;
    fireDueTimer(instance: WorkflowInstance, now: number, activityId?: string | undefined): WorkflowTimerResult;
    restore(snapshot: string): WorkflowInstance;
}
```

## WorkflowActivity

```ts
export interface WorkflowActivity {
    readonly id: string;
    readonly nodeId: string;
    readonly kind: WorkflowActivityKind;
    readonly iteration: number;
    readonly dueAt?: number;
    readonly scopeExecutionId?: string;
    readonly multiInstance?: {
        readonly roundId: string;
        readonly index: number;
        readonly item: string;
        readonly resourceId: string;
    };
}
```

## WorkflowActivityError

```ts
export declare class WorkflowActivityError extends Error {
    readonly code = "not-active";
    constructor(id: string);
}
```

## WorkflowActivityKind

```ts
export type WorkflowActivityKind = "userTask" | "serviceTask";
```

## WorkflowActivityResultError

```ts
export declare class WorkflowActivityResultError extends TypeError {
    constructor(message: string);
}
```

## WorkflowAdvance

```ts
export interface WorkflowAdvance {
    readonly instance: WorkflowInstance;
    readonly executedNodeId?: string;
    readonly activatedActivity?: WorkflowActivity;
    readonly activatedActivities?: readonly WorkflowActivity[];
    readonly completedActivity?: WorkflowActivity;
    readonly dataUpdates?: ProcessData;
}
```

## WorkflowDefinition

```ts
export interface WorkflowDefinition extends WorkflowScope {
    readonly id: string;
}
```

## WorkflowDefinitionError

```ts
export declare class WorkflowDefinitionError extends Error {
    readonly code: WorkflowDefinitionErrorCode;
    readonly elementId: string | undefined;
    constructor(code: WorkflowDefinitionErrorCode, message: string, elementId?: string, options?: ErrorOptions);
}
```

## WorkflowDefinitionErrorCode

```ts
export type WorkflowDefinitionErrorCode = "invalid-id" | "duplicate-id" | "unknown-node" | "unsupported-node" | "invalid-start" | "invalid-connections" | "invalid-condition" | "invalid-loop" | "invalid-activity" | "invalid-timer" | "invalid-multi-instance" | "disconnected";
```

## WorkflowExpression

```ts
export interface WorkflowExpression {
    readonly source: string;
    readonly language: string;
}
```

## WorkflowFailure

```ts
export type WorkflowFailure = {
    readonly code: "deadlock";
} | {
    readonly code: "firing-rejected" | "no-matching-route";
    readonly nodeId: string;
} | {
    readonly code: "condition-error" | "invalid-multi-instance-input";
    readonly nodeId: string;
    readonly message: string;
};
```

## WorkflowInstance

```ts
declare class WorkflowInstance {
    readonly activities: readonly WorkflowActivity[];
    readonly scopeExecutions: readonly WorkflowScopeExecution[];
    constructor(state: State, definitionKey: string, activities: readonly WorkflowActivity[], scopeExecutions: readonly WorkflowScopeExecution[]);
    get status(): WorkflowStatus;
    get reachedEnds(): readonly string[];
    get nextTimer(): WorkflowTimer | undefined;
    get failure(): WorkflowFailure | undefined;
    snapshot(): string;
}
```

## WorkflowNode

```ts
export type WorkflowNode = FlowNode & ({
    readonly kind: "start" | "step" | "end" | "xor" | "and" | WorkflowActivityKind;
} | {
    readonly kind: "subProcess";
    readonly scope: WorkflowScope;
} | {
    readonly kind: "boundaryTimer";
    readonly attachedTo: string;
    readonly durationMs: number;
});
```

## WorkflowScope

```ts
export interface WorkflowScope {
    readonly nodes: readonly WorkflowNode[];
    readonly flows: readonly SequenceFlow[];
    readonly fields?: Readonly<Record<string, ValueKind>>;
}
```

## WorkflowScopeExecution

```ts
export interface WorkflowScopeExecution {
    readonly id: string;
    readonly nodeId: string;
    readonly parentId?: string;
    readonly fields: Readonly<Record<string, ValueKind>>;
    readonly data: ProcessData;
}
```

## WorkflowStatus

```ts
export type WorkflowStatus = "running" | "completed" | "failed";
```

## WorkflowTimeError

```ts
export declare class WorkflowTimeError extends RangeError {
    constructor(message: string);
}
```

## WorkflowTimer

```ts
export interface WorkflowTimer {
    readonly activityId: string;
    readonly dueAt: number;
}
```

## WorkflowTimerResult

```ts
export type WorkflowTimerResult = {
    readonly status: "ignored" | "failed";
    readonly instance: WorkflowInstance;
} | {
    readonly status: "fired";
    readonly instance: WorkflowInstance;
    readonly timer: WorkflowTimer;
    readonly executedNodeId: string;
};
```
