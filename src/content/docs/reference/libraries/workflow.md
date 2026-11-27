---
title: "@getriebe/workflow"
description: "Execute workflow definitions and snapshot running instances."
---

<!-- Generated from the pinned source. See the documentation README. -->

Execute workflow definitions and snapshot running instances.

Source revision `0ed8fb52f7dcec4a6218cd88bfdc416bf0cab5ff`.

## ActivityLoop

```ts
export interface ActivityLoop {
    readonly condition: WorkflowExpression;
    readonly testBefore: boolean;
    readonly maximum?: number;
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
    advance(instance: WorkflowInstance, data?: ProcessData): WorkflowAdvance;
    completeActivity(instance: WorkflowInstance, id: string): WorkflowAdvance;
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

## WorkflowAdvance

```ts
export interface WorkflowAdvance {
    readonly instance: WorkflowInstance;
    readonly executedNodeId?: string;
    readonly activatedActivity?: WorkflowActivity;
}
```

## WorkflowDefinition

```ts
export interface WorkflowDefinition {
    readonly id: string;
    readonly nodes: readonly WorkflowNode[];
    readonly flows: readonly SequenceFlow[];
    readonly fields?: Readonly<Record<string, ValueKind>>;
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
export type WorkflowDefinitionErrorCode = "invalid-id" | "duplicate-id" | "unknown-node" | "unsupported-node" | "invalid-start" | "invalid-connections" | "invalid-condition" | "invalid-loop" | "invalid-activity" | "disconnected";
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
    readonly code: "condition-error";
    readonly nodeId: string;
    readonly message: string;
};
```

## WorkflowInstance

```ts
declare class WorkflowInstance {
    readonly activities: readonly WorkflowActivity[];
    constructor(state: State, definitionKey: string, activities: readonly WorkflowActivity[]);
    get status(): WorkflowStatus;
    get reachedEnds(): readonly string[];
    get failure(): WorkflowFailure | undefined;
    snapshot(): string;
}
```

## WorkflowNode

```ts
export interface WorkflowNode {
    readonly id: string;
    readonly kind: "start" | "step" | "end" | "xor" | "and" | WorkflowActivityKind;
    readonly requiredInputs?: readonly string[];
    readonly defaultFlowId?: string;
    readonly loop?: ActivityLoop;
}
```

## WorkflowStatus

```ts
export type WorkflowStatus = "running" | "completed" | "failed";
```
