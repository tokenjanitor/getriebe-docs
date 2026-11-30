---
title: "@getriebe/petri"
description: "Inspect and fire Petri nets with explicit token bindings."
---

<!-- Generated from the pinned source. See the documentation README. -->

Inspect and fire Petri nets with explicit token bindings.

Source revision `b1e69ada79e7e2f4aef8e462436db188c8747be7`.

## Arc

```ts
export interface Arc {
    readonly place: PlaceId;
    readonly weight?: number;
}
```

## FiringResult

```ts
export type FiringResult = {
    readonly status: "fired";
    readonly marking: Marking;
    readonly consumed: readonly PlaceTokens[];
    readonly produced: readonly PlaceTokens[];
} | {
    readonly status: "rejected";
    readonly reason: "unknown-transition" | "disabled" | "invalid-binding" | "capacity";
};
```

## Marking

```ts
declare class Marking {
    constructor(owner: PetriNet, snapshot: MarkingSnapshot);
    get size(): number;
    get nextTokenId(): TokenId;
    tokens(place: PlaceId): readonly TokenId[];
    count(place: PlaceId): number;
    snapshot(): MarkingSnapshot;
}
```

## MarkingSnapshot

```ts
export interface MarkingSnapshot {
    readonly nextTokenId: TokenId;
    readonly places: readonly PlaceTokens[];
}
```

## maxLiveTokens

```ts
export declare const maxLiveTokens = 100000;
```

## NetDefinition

```ts
export interface NetDefinition {
    readonly places: readonly PlaceId[];
    readonly transitions: readonly TransitionDefinition[];
}
```

## PetriNet

```ts
export declare class PetriNet {
    constructor(definition: NetDefinition);
    initialMarking(counts?: readonly PlaceCount[]): Marking;
    restoreMarking(snapshot: unknown): Marking;
    isEnabled(marking: Marking, id: TransitionId): boolean;
    enabledTransitions(marking: Marking): readonly TransitionId[];
    fire(marking: Marking, id: TransitionId, binding?: readonly PlaceTokens[]): FiringResult;
    clearPlaces(marking: Marking, places: ReadonlySet<PlaceId>): Marking;
}
```

## PlaceCount

```ts
export interface PlaceCount {
    readonly place: PlaceId;
    readonly count: number;
}
```

## PlaceId

```ts
export type PlaceId = string;
```

## PlaceTokens

```ts
export interface PlaceTokens {
    readonly place: PlaceId;
    readonly tokens: readonly TokenId[];
}
```

## TokenId

```ts
export type TokenId = number;
```

## TransitionDefinition

```ts
export interface TransitionDefinition {
    readonly id: TransitionId;
    readonly inputs: readonly Arc[];
    readonly outputs: readonly Arc[];
}
```

## TransitionId

```ts
export type TransitionId = string;
```
