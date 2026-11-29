---
title: "@getriebe/http-client"
description: "Call the same-origin worklist and session API from a browser host."
---

<!-- Generated from the pinned source. See the documentation README. -->

Call the same-origin worklist and session API from a browser host.

Source revision `ac078ea4fac71d9b36496473bf56c74a2e575cb3`.

## createGetriebeClient

Browser client for a Getriebe API routed through this page's origin.

```ts
export declare function createGetriebeClient(options?: {
    readonly fetch?: typeof fetch;
    readonly apiPath?: string;
}): GetriebeClient;
```

## FailureKind

```ts
export type FailureKind = "unauthenticated" | "forbidden" | "conflict" | "http" | "invalid-response";
```

## GetriebeClient

```ts
export interface GetriebeClient {
    login(username: string, password: string): Promise<void>;
    logout(): Promise<void>;
    worklist(query?: WorklistQuery): Promise<TaskPage>;
    claim(taskId: string): Promise<TaskSummary>;
    release(taskId: string): Promise<TaskSummary>;
}
```

## GetriebeError

```ts
export declare class GetriebeError extends Error {
    readonly kind: FailureKind;
    readonly status: number | undefined;
    readonly problemType: string | undefined;
    constructor(kind: FailureKind, message: string, status?: number, problemType?: string);
}
```

## readScopePath

```ts
export declare function readScopePath(value: unknown): readonly SubProcessExecution[] | undefined;
```

## SubProcessExecution

```ts
export interface SubProcessExecution {
    readonly id: string;
    readonly bpmnElementId: string;
    readonly targetVersionId?: string;
}
```

## TaskPage

```ts
export interface TaskPage {
    readonly items: readonly TaskSummary[];
    readonly nextCursor?: string;
}
```

## TaskSummary

```ts
export interface TaskSummary {
    readonly id: string;
    readonly instanceId: string;
    readonly modelId: string;
    readonly versionId: string;
    readonly bpmnElementId: string;
    readonly state: string;
    readonly createdAt: string;
    readonly dueAt?: string;
    readonly scopePath?: readonly SubProcessExecution[];
    readonly multiInstance?: {
        readonly roundId: string;
        readonly index: number;
        readonly item: string;
    };
    readonly actions: readonly string[];
    readonly assignee?: {
        readonly id: string;
        readonly displayName?: string;
    };
    readonly role?: {
        readonly key: string;
        readonly name?: string;
    };
}
```

## WorklistQuery

```ts
export interface WorklistQuery {
    readonly cursor?: string;
    readonly limit?: number;
    readonly roleKey?: string;
    readonly instanceId?: string;
}
```
