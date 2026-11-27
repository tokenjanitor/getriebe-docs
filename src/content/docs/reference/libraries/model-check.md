---
title: "@getriebe/model-check"
description: "Analyse supported model behaviour with bounded exploration."
---

<!-- Generated from the pinned source. See the documentation README. -->

Analyse supported model behaviour with bounded exploration.

Source revision `0ed8fb52f7dcec4a6218cd88bfdc416bf0cab5ff`.

## BehavioralCheck

```ts
export interface BehavioralCheck {
    readonly property: BehaviorProperty;
    readonly result: BehaviorResult;
    readonly message: string;
    readonly assumptions: readonly string[];
    readonly limits: BehaviorLimits;
    readonly counterexample?: Counterexample;
}
```

## BehaviorDiagnostic

```ts
export interface BehaviorDiagnostic {
    readonly severity: "error" | "warning";
    readonly code: string;
    readonly message: string;
    readonly elementId?: string;
}
```

## BehaviorLimits

```ts
export interface BehaviorLimits {
    readonly maxStates: number;
    readonly maxTransitions: number;
    readonly maxLiveTokens: number;
}
```

## BehaviorProperty

```ts
export type BehaviorProperty = (typeof properties)[number];
```

## BehaviorReport

```ts
export interface BehaviorReport {
    readonly checkerVersion: string;
    readonly behavioralChecks: readonly BehavioralCheck[];
    readonly exploredStates: number;
    readonly exploredTransitions: number;
    readonly closed: boolean;
}
```

## BehaviorResult

```ts
export type BehaviorResult = "proven" | "violated" | "unknown" | "not_checked";
```

## checkerVersion

```ts
export declare const checkerVersion = "marking-search/v1";
```

## checkModelBehavior

```ts
export declare function checkModelBehavior(model: BpmnModel, options?: Partial<BehaviorLimits>): BehaviorReport;
```

## CheckStep

```ts
export interface CheckStep {
    readonly elementId: string;
    readonly flowId?: string;
    readonly outcome?: "repeat" | "skip" | "no-route";
}
```

## Counterexample

```ts
export interface Counterexample {
    readonly kind: "concrete" | "abstract";
    readonly steps: readonly CheckStep[];
    readonly elementId?: string;
}
```

## defaultBehaviorLimits

```ts
export declare const defaultBehaviorLimits: BehaviorLimits;
```

## deploymentDecision

```ts
export declare function deploymentDecision(structure: "valid" | "invalid" | "unknown", report?: BehaviorReport): {
    readonly deployable: boolean;
    readonly diagnostics: readonly BehaviorDiagnostic[];
};
```
