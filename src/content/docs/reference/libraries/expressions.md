---
title: "@getriebe/expressions"
description: "Compile and evaluate expressions over typed process data."
---

<!-- Generated from the pinned source. See the documentation README. -->

Compile and evaluate expressions over typed process data.

Source revision `ac078ea4fac71d9b36496473bf56c74a2e575cb3`.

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

## DecimalInterval

```ts
export interface DecimalInterval {
    readonly lower?: DecimalBoundary;
    readonly upper?: DecimalBoundary;
}
```

## DecisionCoverageError

```ts
export declare class DecisionCoverageError extends Error {
    readonly ruleId: string;
    constructor(ruleId: string, message: string);
}
```

## DecisionRule

```ts
export interface DecisionRule extends DecimalInterval {
    readonly id: string;
    readonly output: readonly string[];
}
```

## EXPRESSION_LANGUAGE

```ts
export declare const EXPRESSION_LANGUAGE = "https://tokenjanitor.github.io/getriebe/languages/expression/v1";
```

## EXPRESSION_SCRIPT_FORMAT

```ts
export declare const EXPRESSION_SCRIPT_FORMAT = "application/vnd.getriebe.expression-v1";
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

## expressionScriptEvaluator

```ts
export declare const expressionScriptEvaluator: ScriptEvaluator;
```

## JAVASCRIPT_SCRIPT_FORMAT

```ts
export declare const JAVASCRIPT_SCRIPT_FORMAT = "text/javascript";
```

## matchesInterval

```ts
export declare function matchesInterval(input: DecimalValue, interval: DecimalInterval): boolean;
```

## readDecisionInterval

```ts
export declare function readDecisionInterval(source: string): DecimalInterval;
```

## readDecisionOutput

```ts
export declare function readDecisionOutput(source: string): readonly string[];
```

## ScriptEvaluator

```ts
export interface ScriptEvaluator {
    readonly format: string;
    compile(source: string, inputs: Readonly<Record<string, ValueKind>>, output: ValueKind): (inputs: Readonly<Record<string, EncodedProcessValue>>) => unknown;
}
```

## validateDecisionCoverage

```ts
export declare function validateDecisionCoverage(rules: readonly DecisionRule[]): void;
```
