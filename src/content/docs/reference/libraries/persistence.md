---
title: "@getriebe/persistence"
description: "Connect the storage adapters and their transaction interfaces."
---

<!-- Generated from the pinned source. See the documentation README. -->

Connect the storage adapters and their transaction interfaces.

Source revision `03561f50d8b5ac79232d6500b3e3d8a958097abd`.

## checkRecordKey

```ts
export declare function checkRecordKey(value: string): void;
```

## decodeRecordValue

```ts
export declare function decodeRecordValue(value: unknown): JsonValue;
```

## decodeStoredRecords

```ts
export declare function decodeStoredRecords(rows: readonly Readonly<Record<string, unknown>>[]): readonly StoredRecord[];
```

## encodeRecordValue

```ts
export declare function encodeRecordValue(value: JsonValue): string;
```

## JsonValue

```ts
export type JsonValue = null | boolean | number | string | readonly JsonValue[] | {
    readonly [key: string]: JsonValue;
};
```

## openPostgres

```ts
export declare function openPostgres(options: PostgresOptions): Promise<Persistence>;
```

## openSqlite

```ts
export declare function openSqlite(options?: SqliteOptions): Promise<Persistence>;
```

## Persistence

```ts
export interface Persistence {
    readonly capabilities: StorageCapabilities;
    transaction<T>(work: (transaction: StorageTransaction) => Promise<T> | T): Promise<T>;
    close(): Promise<void>;
}
```

## PersistenceError

```ts
export declare class PersistenceError extends Error {
    readonly code: PersistenceErrorCode;
    constructor(code: PersistenceErrorCode, message: string, options?: ErrorOptions);
}
```

## PersistenceErrorCode

```ts
export type PersistenceErrorCode = "conflict" | "unavailable" | "storage" | "commit-unknown" | "schema-incompatible" | "invalid-use";
```

## PostgresOptions

```ts
export interface PostgresOptions {
    readonly connectionString: string;
}
```

## recordKey

```ts
export declare function recordKey(namespace: string, id: string): readonly [string, string];
```

## recordSchemaUpdates

```ts
export declare function recordSchemaUpdates(rows: readonly Readonly<Record<string, unknown>>[]): readonly string[];
```

## recordStoreSql

```ts
export declare const recordStoreSql: Readonly<{
    createVersionTable: "CREATE TABLE IF NOT EXISTS getriebe_schema (\n    singleton INTEGER PRIMARY KEY CHECK (singleton = 1),\n    version INTEGER NOT NULL\n  )";
    readVersion: "SELECT version FROM getriebe_schema";
    verifyRecordTable: "SELECT namespace, id, value FROM getriebe_record WHERE 1 = 0";
    get: "SELECT value FROM getriebe_record WHERE namespace = $1 AND id = $2";
    list: "SELECT id, value FROM getriebe_record WHERE namespace = $1";
    put: "INSERT INTO getriebe_record (namespace, id, value) VALUES ($1, $2, $3)\n        ON CONFLICT (namespace, id) DO UPDATE SET value = excluded.value";
    delete: "DELETE FROM getriebe_record WHERE namespace = $1 AND id = $2";
}>;
```

## SqliteOptions

```ts
export interface SqliteOptions {
    readonly path?: string;
}
```

## StorageCapabilities

```ts
export interface StorageCapabilities {
    readonly adapter: "sqlite" | "postgres";
    readonly isolation: "serialized-sqlite-writers" | "serializable";
    readonly survivesOrderedRestart: boolean;
}
```

## StorageTransaction

```ts
export interface StorageTransaction {
    get(namespace: string, id: string): Promise<JsonValue | undefined>;
    list(namespace: string): Promise<readonly StoredRecord[]>;
    put(namespace: string, id: string, value: JsonValue): Promise<void>;
    delete(namespace: string, id: string): Promise<boolean>;
}
```

## StoredRecord

```ts
export interface StoredRecord {
    readonly id: string;
    readonly value: JsonValue;
}
```
