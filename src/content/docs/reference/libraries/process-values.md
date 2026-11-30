---
title: "@getriebe/process-values"
description: "Represent and validate scalar process data and typed values."
---

<!-- Generated from the pinned source. See the documentation README. -->

Represent and validate scalar process data and typed values.

Source revision `b1e69ada79e7e2f4aef8e462436db188c8747be7`.

## bindMessagePayload

```ts
export declare function bindMessagePayload(values: ProcessData, bindings: readonly MessageBinding[]): ProcessData;
```

## calculate

```ts
export declare function calculate(operation: NumericOperation, left: NumericValue, right: NumericValue): NumericValue;
```

## compareNumbers

```ts
export declare function compareNumbers(left: NumericValue, right: NumericValue): -1 | 0 | 1;
```

## DECIMAL_INTEGER_DIGITS

```ts
export declare const DECIMAL_INTEGER_DIGITS = 128;
```

## DECIMAL_SCALE

```ts
export declare const DECIMAL_SCALE = 128;
```

## DecimalRounding

```ts
export type DecimalRounding = "HALF_UP" | "HALF_EVEN";
```

## DecimalValue

```ts
export type DecimalValue = Readonly<{
    kind: "decimal";
    value: string;
    [validNumber]: true;
}>;
```

## decodeMessagePayload

```ts
export declare function decodeMessagePayload(contract: MessageContract, payload: unknown): ProcessData;
```

## decodeProcessData

```ts
export declare function decodeProcessData(fields: Readonly<Record<string, ValueKind>>, input: unknown): ProcessData;
```

## decodeProcessValue

```ts
export declare function decodeProcessValue<K extends ValueKind>(kind: K, input: unknown): Extract<ProcessValue, {
    kind: K;
}>;
```

## divideRounded

```ts
export declare function divideRounded(left: NumericValue, right: NumericValue, scale: number, mode: DecimalRounding): DecimalValue;
```

## EncodedProcessValue

```ts
export type EncodedProcessValue = string | boolean | readonly string[] | readonly boolean[];
```

## encodeProcessValue

```ts
export declare function encodeProcessValue(value: ProcessValue): EncodedProcessValue;
```

## LONG_MAX

```ts
export declare const LONG_MAX: bigint;
```

## LONG_MIN

```ts
export declare const LONG_MIN: bigint;
```

## longValue

```ts
export declare function longValue(value: bigint): LongValue;
```

## LongValue

```ts
export type LongValue = Readonly<{
    kind: "long";
    value: bigint;
    [validNumber]: true;
}>;
```

## MAX_TIMER_DURATION_MS

```ts
export declare const MAX_TIMER_DURATION_MS: number;
```

## MAX_UTC_TIMESTAMP_MS

```ts
export declare const MAX_UTC_TIMESTAMP_MS = 253402300799999;
```

## MessageBinding

```ts
export interface MessageBinding {
    readonly field: string;
    readonly target: string;
}
```

## MessageContract

```ts
export interface MessageContract {
    readonly type: MessageType;
    readonly fields: Readonly<Record<string, MessageField>>;
}
```

## MessageField

```ts
export interface MessageField {
    readonly kind: ScalarKind;
    readonly required: boolean;
}
```

## MessageType

```ts
export interface MessageType {
    readonly namespace: string;
    readonly id: string;
}
```

## messageTypeKey

```ts
export declare function messageTypeKey({ namespace, id }: MessageType): string;
```

## MIN_UTC_TIMESTAMP_MS

```ts
export declare const MIN_UTC_TIMESTAMP_MS = -62135596800000;
```

## NumericValue

```ts
export type NumericValue = LongValue | DecimalValue;
```

## ProcessData

```ts
export type ProcessData = Readonly<Partial<Record<string, ProcessValue>>>;
```

## ProcessValue

```ts
export type ProcessValue = NumericValue | Readonly<{
    kind: "string";
    value: string;
}> | Readonly<{
    kind: "boolean";
    value: boolean;
}> | Readonly<{
    kind: "string-list";
    value: readonly string[];
}> | Readonly<{
    kind: "boolean-list";
    value: readonly boolean[];
}>;
```

## ScalarKind

```ts
export type ScalarKind = "string" | "boolean" | "long" | "decimal";
```

## ValueError

```ts
export declare class ValueError extends Error {
    readonly code: ValueErrorCode;
    constructor(code: ValueErrorCode, message: string);
}
```

## ValueErrorCode

```ts
export type ValueErrorCode = "invalid_value" | "out_of_range" | "division_by_zero" | "inexact_division";
```

## ValueKind

```ts
export type ValueKind = ScalarKind | "string-list" | "boolean-list";
```
