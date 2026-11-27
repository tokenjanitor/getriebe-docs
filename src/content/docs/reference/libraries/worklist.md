---
title: "@getriebe/worklist"
description: "Embed the React worklist in an application that owns the session."
---

<!-- Generated from the pinned source. See the documentation README. -->

Embed the React worklist in an application that owns the session.

Source revision `6fc2dadf27cec0e554f799cb3a813db874a27da3`.

Additional import paths:

- `@getriebe/worklist/functional.css`
- `@getriebe/worklist/theme.css`

## Worklist

```ts
export declare function Worklist({ client, onOpenTask, onSessionExpired, refreshIntervalMs, pageSize, }: WorklistProps): import("react").JSX.Element;
```

## WorklistProps

```ts
export interface WorklistProps {
    readonly client: GetriebeClient;
    readonly onOpenTask: (task: TaskSummary) => void;
    readonly onSessionExpired: () => void;
    readonly refreshIntervalMs?: number;
    readonly pageSize?: number;
}
```
