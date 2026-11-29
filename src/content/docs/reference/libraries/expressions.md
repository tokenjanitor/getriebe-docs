---
title: "@getriebe/expressions"
description: "Compile and evaluate expressions over typed process data."
---

<!-- Generated from the pinned source. See the documentation README. -->

Compile and evaluate expressions over typed process data.

Source revision `03561f50d8b5ac79232d6500b3e3d8a958097abd`.

## CompiledExpression

```ts
export interface CompiledExpression extends Evaluator {
    readonly referencedFields: readonly string[];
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

## compileResourceLookup

```ts
export declare function compileResourceLookup(request: {
    readonly source: string;
    readonly language: string | undefined;
    readonly inputName: string;
}): Readonly<Record<string, string>>;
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
