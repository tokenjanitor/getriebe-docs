---
title: "@getriebe/bpmn"
description: "Import BPMN into Getriebe’s workflow model and inspect import diagnostics."
---

<!-- Generated from the pinned source. See the documentation README. -->

Import BPMN into Getriebe’s workflow model and inspect import diagnostics.

Source revision `330d0268342e9740339ab50ca7f700e3856f8317`.

## BPMN_NAMESPACE

```ts
export declare const BPMN_NAMESPACE = "http://www.omg.org/spec/BPMN/20100524/MODEL";
```

## BpmnActivityLoop

```ts
export interface BpmnActivityLoop {
    readonly testBefore: boolean;
    readonly maximum?: number;
    readonly condition: BpmnExpression;
}
```

## BpmnBoundaryTimer

```ts
export interface BpmnBoundaryTimer {
    readonly id: string;
    readonly kind: "boundaryTimer";
    readonly attachedTo: string;
    readonly duration: BpmnExpression;
    readonly durationMs: number;
}
```

## BpmnCapability

```ts
export type BpmnCapability = "sequence" | "xor" | "and" | "graph-loop" | "activity-loop" | "user-task" | "boundary-timer" | "parallel-multi-instance" | "personal-assignment" | "service-task" | "typed-data" | "expressions";
```

## BpmnDataInput

```ts
export interface BpmnDataInput {
    readonly name: string;
    readonly kind: ValueKind;
    readonly source: string;
}
```

## BpmnDataOutput

```ts
export interface BpmnDataOutput {
    readonly name: string;
    readonly kind: ValueKind;
    readonly target: string;
}
```

## BpmnDiagnostic

```ts
export interface BpmnDiagnostic {
    readonly severity: "error";
    readonly code: string;
    readonly message: string;
    readonly elementId?: string;
    readonly line?: number;
    readonly column?: number;
}
```

## BpmnExpression

```ts
export interface BpmnExpression {
    readonly source: string;
    readonly language: string;
}
```

## BpmnFlow

```ts
export interface BpmnFlow {
    readonly id: string;
    readonly source: string;
    readonly target: string;
    readonly condition?: BpmnExpression;
}
```

## BpmnImportOptions

```ts
export interface BpmnImportOptions {
    readonly availableCapabilities?: ReadonlySet<BpmnCapability>;
}
```

## BpmnImportResult

```ts
export type BpmnImportResult = {
    readonly status: "valid";
    readonly model: BpmnModel;
    readonly diagnostics: readonly [];
} | {
    readonly status: "invalid";
    readonly diagnostics: readonly BpmnDiagnostic[];
};
```

## BpmnModel

```ts
export interface BpmnModel {
    readonly targetNamespace: string;
    readonly processId: string;
    readonly originalXml: string;
    readonly hasDiagram: boolean;
    readonly nodes: readonly BpmnNode[];
    readonly flows: readonly BpmnFlow[];
    readonly fields: Readonly<Record<string, ValueKind>>;
    readonly resources: readonly {
        readonly id: string;
        readonly name?: string;
    }[];
    readonly requiredCapabilities: readonly BpmnCapability[];
}
```

## BpmnNode

```ts
export type BpmnNode = BpmnBoundaryTimer | {
    readonly id: string;
    readonly kind: "start" | "end" | "and";
} | {
    readonly id: string;
    readonly kind: "xor";
    readonly defaultFlowId?: string;
} | (BpmnTask & {
    readonly kind: "userTask";
    readonly resourceId?: string;
    readonly recipientField?: string;
    readonly multiInstance?: BpmnParallelMultiInstance;
}) | (BpmnTask & {
    readonly kind: "serviceTask";
    readonly handler: string;
});
```

## BpmnParallelMultiInstance

```ts
export interface BpmnParallelMultiInstance {
    readonly inputCollection: BpmnDataInput;
    readonly outputCollection: BpmnDataOutput;
    readonly inputItem: string;
    readonly outputItem: string;
    readonly roleByItem: Readonly<Record<string, string>>;
}
```

## EXTENSION_NAMESPACE

```ts
export declare const EXTENSION_NAMESPACE = "https://tokenjanitor.github.io/getriebe/bpmn/extensions/v1";
```

## importBpmn

```ts
export declare function importBpmn(xml: string, options?: BpmnImportOptions): BpmnImportResult;
```
