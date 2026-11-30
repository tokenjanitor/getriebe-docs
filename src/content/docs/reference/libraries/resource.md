---
title: "@getriebe/resource"
description: "Evaluate role and membership rules at the resource boundary."
---

<!-- Generated from the pinned source. See the documentation README. -->

Evaluate role and membership rules at the resource boundary.

Source revision `b1e69ada79e7e2f4aef8e462436db188c8747be7`.

## assertCanAct

```ts
export declare function assertCanAct(task: TaskAssignment, actor: TaskActor, action: TaskAction): void;
```

## AssignmentError

```ts
export declare class AssignmentError extends Error {
    readonly code: AssignmentErrorCode;
    constructor(code: AssignmentErrorCode, message: string);
}
```

## AssignmentErrorCode

```ts
export type AssignmentErrorCode = "forbidden" | "task-not-open" | "task-withdrawn" | "task-already-claimed" | "task-not-assigned";
```

## availableActions

```ts
export declare function availableActions(task: TaskAssignment, actor: TaskActor): readonly TaskAction[];
```

## isEligible

```ts
export declare function isEligible(task: TaskAssignment, actor: TaskActor): boolean;
```

## Person

```ts
export interface Person {
    readonly id: string;
    readonly displayName: string;
}
```

## seesWorkItem

```ts
export declare function seesWorkItem(task: TaskAssignment, actor: TaskActor): boolean;
```

## TaskAction

```ts
export type TaskAction = "claim" | "release" | "complete";
```

## TaskActor

```ts
export interface TaskActor extends Person {
    readonly roles: readonly string[];
    readonly administrator: boolean;
}
```

## TaskAssignment

```ts
export interface TaskAssignment {
    readonly roleKey?: string;
    readonly recipientId?: string;
    readonly state: "open" | "completed" | "withdrawn";
    readonly assignee?: Person;
}
```
