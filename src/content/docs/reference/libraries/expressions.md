---
title: "@getriebe/expressions"
description: "Compile and evaluate expressions over typed process data."
---

<!-- Generated from the pinned source. See the documentation README. -->

Compile and evaluate expressions over typed process data.

Source revision `0ed8fb52f7dcec4a6218cd88bfdc416bf0cab5ff`.

## CompiledExpression

```ts
export interface CompiledExpression {
    readonly kind: ValueKind;
    evaluate(data: ProcessData): ProcessValue;
}
```

## compileExpression

```ts
export declare function compileExpression(request: {
    readonly source: string;
    readonly language: string | undefined;
    readonly fields: Readonly<Record<string, ValueKind>>;
    readonly expectedKind?: ValueKind;
}): CompiledExpression;
```

## EXPRESSION_LANGUAGE

```ts
export declare const EXPRESSION_LANGUAGE = "https://tokenjanitor.github.io/getriebe/languages/expression/v1";
```

## ExpressionError

```ts
export declare class ExpressionError extends Error {
    readonly code: ExpressionErrorCode;
    readonly location: Readonly<{
        from: number;
        to: number;
    }> | undefined;
    constructor(code: ExpressionErrorCode, message: string, location?: {
        from: number;
        to: number;
    });
}
```

## ExpressionErrorCode

```ts
export type ExpressionErrorCode = "unsupported_language" | "invalid_syntax" | "unsupported_syntax" | "unknown_field" | "wrong_type" | "missing_value" | "expression_limit";
```
