---
title: "@getriebe/worklist"
description: "Embed the React worklist in an application that owns the session."
---

<!-- Generated from the pinned source. See the documentation README. -->

Embed the React worklist in an application that owns the session.

Source revision `b1e69ada79e7e2f4aef8e462436db188c8747be7`.

Additional import paths:

- `@getriebe/worklist/functional.css`
- `@getriebe/worklist/theme.css`

## Worklist

```ts
export declare function Worklist({ client, onOpenTask, taskTitle, onSessionExpired, refreshIntervalMs, pageSize, }: WorklistProps): import("react").JSX.Element;
```

## WorklistProps

```ts
export interface WorklistProps {
    readonly client: GetriebeClient;
    readonly taskTitle?: (task: TaskSummary) => string;
    readonly onOpenTask: (task: TaskSummary) => void;
    readonly onSessionExpired: () => void;
    readonly refreshIntervalMs?: number;
    readonly pageSize?: number;
}
```
