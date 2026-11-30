---
title: "Server HTTP API"
description: "Operations and OpenAPI schemas for the Getriebe Effect server."
---

<!-- Generated from the pinned source. See the documentation README. -->

This reference lists the Effect server operations at source revision `b1e69ada79e7e2f4aef8e462436db188c8747be7`.
Download [the full OpenAPI document](/reference/getriebe.openapi.json) for request and response schemas.

See the [HTTP session contract](/specification/http-session/) and the
[server integration guide](/guides/integration/server/) for session and CSRF handling.

## Administrative operations

| Method and path | Operation | Response status |
| --- | --- | --- |
| `GET /api/v1/admin/activities` | adminOperations.activities | 200, 400, 401, 403, 409, 413, 415, 500, 503 |
| `GET /api/v1/admin/instances/{instanceId}/execution` | adminOperations.execution | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `GET /api/v1/admin/operations` | adminOperations.dashboard | 200, 400, 401, 403, 409, 413, 415, 500, 503 |

The administrative instance execution response includes the committed `modeledErrors` history, when present.
[Read BPMN Error history](/guides/administration/#read-bpmn-error-history).

## Open process problems

| Method and path | Operation | Response status |
| --- | --- | --- |
| `GET /api/v1/admin/problems` | adminProblems.listProblems | 200, 400, 401, 403, 409, 413, 415, 500, 503 |

An unhandled BPMN Error creates one open workflow problem. Its `modeledError` carries the error code, published source event and version, occurrence time and active execution path.
[Administrative problem contract](/specification/http-admin-problems/#unhandled-bpmn-error).

## Models and deployments

| Method and path | Operation | Response status |
| --- | --- | --- |
| `GET /api/v1/capabilities` | models.getCapabilities | 200, 400, 401, 403, 409, 413, 415, 500, 503 |
| `POST /api/v1/deployments` | models.deployModel | 201, 400, 401, 403, 409, 413, 415, 422, 500, 503 |
| `GET /api/v1/deployments/{deploymentId}` | models.getDeployment | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `POST /api/v1/model-validations` | models.validateModel | 200, 400, 401, 403, 409, 413, 415, 500, 503 |
| `GET /api/v1/model-versions/{versionId}` | models.getVersion | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `POST /api/v1/model-versions/{versionId}/archive` | models.archive | 204, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `GET /api/v1/model-versions/{versionId}/bpmn` | models.getBpmn | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `POST /api/v1/model-versions/{versionId}/reactivate` | models.reactivate | 204, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `GET /api/v1/model-versions/{versionId}/schema-files` | models.getSchemaFiles | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `GET /api/v1/model-versions/{versionId}/start-data-schema` | models.getStartSchema | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `GET /api/v1/models` | models.listModels | 200, 400, 401, 403, 409, 413, 415, 500, 503 |
| `GET /api/v1/models/{modelId}` | models.getModel | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `GET /api/v1/models/{modelId}/history` | models.getHistory | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `GET /api/v1/models/{modelId}/versions` | models.listVersions | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |

### BPMN and XSD bundles

For a model with local schema Imports, send application/json with the XML in `bpmn` and the local XSD texts in `schemaFiles`, keyed by Import location. A BPMN-only request can use application/xml. The schema-files operation returns the XSD files attached to the published version.

### Call Activity versions and history

The capability endpoint advertises `call-activity`. The expanded BPMN `calledElement` and its Import namespace identify the target model series. Preflight and deployment select the newest startable version and compare its required input and output ports with the call.

`GET /api/v1/model-versions/{versionId}` exposes `processInterface` for a target with declared ports, and `callBindings` for a caller. Each binding contains `callActivityId` and `targetVersionId`. Redeploying identical caller XML can select a different target version. Archiving a target prevents direct starts and new bindings. Existing caller versions retain their recorded targets.

The validation report includes `behaviorTargetVersionIds` when it examines a bound chain. Behavioral checks report search limits and can identify the model version and scope of a counterexample. Reference and port diagnostics identify the affected Call Activity.

`GET /api/v1/instances/{instanceId}` includes `callHistory` for authorized readers. The `executionId` stays the same from `started` to `returned` or `withdrawn`. A nested call may also have a `parentExecutionId`. Called tasks carry the root instance ID, their own model `versionId`, and a scope path whose call entries include `targetVersionId`. An incomplete or invalid result appears as `invalid-call-output`.

See [Call Activity modeling](/guides/modeling/#reuse-a-process-with-a-call-activity) and the [execution contract](/specification/mvp/#wf-015--call-activity).

## Readiness

| Method and path | Operation | Response status |
| --- | --- | --- |
| `GET /api/v1/health/ready` | health.ready | 200, 503 |

## Process instances

| Method and path | Operation | Response status |
| --- | --- | --- |
| `GET /api/v1/instances` | instances.list | 200, 400, 401, 403, 409, 413, 415, 500, 503 |
| `GET /api/v1/instances/{instanceId}` | instances.get | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `POST /api/v1/models/{modelId}/instances` | instances.start | 201, 400, 401, 403, 404, 409, 413, 415, 422, 500, 503 |

An authorized instance detail includes `decisionHistory` after its first committed Business Rule Task decision.
Each entry contains `executionId`, `bpmnElementId`, `decisionTableId`, `ruleId`, `at` and, for a nested task, `scopePath`.
The instance’s `versionId` identifies the published BPMN document and table. The server stores each decision with its bound output and workflow continuation.

A missing or invalid runtime input produces an `invalid-decision-input` issue at the task and leaves its outgoing step inactive.
Model validation reports table and binding errors before deployment.
[Business Rule Task contract](/specification/mvp/#wf-012--business-rule-task).

### BPMN Error history and terminal status

The server advertises `bpmn-error`. Validation associates invalid Error references, codes, payloads and attachments with their BPMN event. A potential error-code mismatch can be deployed.

The authorized instance detail includes `modeledErrors` after the first modeled throw. Each entry contains `at`, `errorCode`, `source` (BPMN element and version), the active `scopePath` if present, and `handler` when caught. A Service Task source adds `serviceExecutionId` and `serviceAttemptId`. The handler records the Error Boundary Event, its version and either `callExecutionId` or `serviceActivityId`. The history retains an entry after the surrounding tasks or instance have completed.

An unhandled Error gives the instance terminal status `failed`. Instance listing accepts `status=failed`. An interrupted call contributes no regular result.
An accepted Service Task fault has state `faulted` and a `faultCode` in the attempt view. The server commits the attempt and the selected Error branch or failed instance together. Only success writes regular Service Task outputs.
The server advertises `service-operation` for native BPMN Operation bindings and `http-service-fault` with the version 1 HTTP connector. See the [delivery reservation walkthrough](/guides/integration/connectors/#reserve-a-delivery-slot).
[BPMN Error execution contract](/specification/mvp/#wf-016--explicit-bpmn-errors-in-calls).

## Sessions

| Method and path | Operation | Response status |
| --- | --- | --- |
| `POST /api/v1/login` | session.login | 200, 400, 401, 403, 409, 413, 415, 422, 429, 500, 503 |
| `POST /api/v1/logout` | session.logout | 204, 400, 401, 403, 409, 413, 415, 422, 429, 500, 503 |
| `GET /api/v1/profile` | session.profile | 200, 400, 401, 403, 409, 413, 415, 422, 429, 500, 503 |
| `GET /api/v1/session/csrf` | session.csrf | 200, 400, 401, 403, 409, 413, 415, 422, 429, 500, 503 |

## Message dispatches

| Method and path | Operation | Response status |
| --- | --- | --- |
| `GET /api/v1/message-dispatches/{dispatchId}` | messageDispatches.get | 200, 400, 401, 403, 404, 409, 413, 415, 422, 500, 503 |
| `POST /api/v1/message-dispatches/{dispatchId}/acceptance` | messageDispatches.accept | 200, 400, 401, 403, 404, 409, 413, 415, 422, 500, 503 |
| `POST /api/v1/message-dispatches/{dispatchId}/attempts` | messageDispatches.retry | 200, 400, 401, 403, 404, 409, 413, 415, 422, 500, 503 |

These administrative operations require an active administrator session. Retry a confirmed failure with its original outgoing ID, or submit an independently obtained transport reference for the adapter to verify an unknown outcome.

See the [dispatch reconciliation contract](/specification/http-admin-problems/#uncertain-message-dispatch).

## Messages

| Method and path | Operation | Response status |
| --- | --- | --- |
| `POST /api/v1/messages` | messages.receive | 200, 400, 401, 403, 404, 409, 413, 415, 422, 500, 503 |
| `GET /api/v1/messages/{receiptId}` | messages.receipt | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |

Authenticate using the sending account and its exact message type grant. Send `message: { namespace, id }`, `messageId`, and a JSON object `payload`. Use JSON strings for long and decimal fields. An identical retry returns the original receipt with its current state.

A receipt identifies the instance and published version. States are `started`, `buffered`, `consumed`, `late` and `cancelled`. Reading a receipt requires the original sender and a current grant.

The server reports `message-forbidden` (403), `message-start-not-found` or `unknown-message-correlation` (404), `message-delivery-conflict`, `confirmation-already-received` or `message-correlation-closed` (409), and `invalid-message-payload` (422).

Follow the [purchase order walkthrough](/guides/integration/purchase-orders/) or read the [delivery contract](/specification/mvp/#api-005--message-delivery-and-receipt).

## Accounts and roles

| Method and path | Operation | Response status |
| --- | --- | --- |
| `POST /api/v1/profile/password` | administration.changePassword | 204, 400, 401, 403, 409, 413, 415, 500, 503 |
| `GET /api/v1/roles` | administration.listRoles | 200, 400, 401, 403, 409, 413, 415, 500, 503 |
| `POST /api/v1/roles` | administration.createRole | 201, 400, 401, 403, 409, 413, 415, 500, 503 |
| `GET /api/v1/roles/{roleKey}` | administration.getRole | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `PATCH /api/v1/roles/{roleKey}` | administration.renameRole | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `DELETE /api/v1/roles/{roleKey}` | administration.deleteRole | 204, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `GET /api/v1/users` | administration.listUsers | 200, 400, 401, 403, 409, 413, 415, 500, 503 |
| `POST /api/v1/users` | administration.createUser | 201, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `GET /api/v1/users/{userId}` | administration.getUser | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `PATCH /api/v1/users/{userId}` | administration.updateUser | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `DELETE /api/v1/users/{userId}` | administration.deleteUser | 204, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `POST /api/v1/users/{userId}/password` | administration.resetPassword | 204, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `PUT /api/v1/users/{userId}/roles` | administration.replaceRoles | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |

## Service Tasks

| Method and path | Operation | Response status |
| --- | --- | --- |
| `GET /api/v1/service-tasks/{executionId}` | serviceTasks.get | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `POST /api/v1/service-tasks/{executionId}/attempts` | serviceTasks.retry | 201, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `GET /api/v1/service-tasks/{executionId}/attempts/{attemptId}` | serviceTasks.getAttempt | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |

When a Sub-Process is withdrawn, remaining Service Task attempts in it are visible as `withdrawn` to authorized readers.
Their audit identifies a timer or Error Boundary Event, a Terminate End Event, or the source Error End Event through `boundaryEventId`, `terminateEventId` or `errorEventId`. An already-started handler may still act externally.
Only a current attempt in an active scope can publish a result. Pending scope timers are read from durable storage at restart.
See the [scope deadline contract](/specification/mvp/#wf-014--intermediate-waits-and-sub-process-withdrawal).

## Worklist and User Tasks

| Method and path | Operation | Response status |
| --- | --- | --- |
| `GET /api/v1/tasks/{taskId}` | worklist.get | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `POST /api/v1/tasks/{taskId}/attempts` | worklist.startAttempt | 201, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `GET /api/v1/tasks/{taskId}/attempts/{attemptId}` | worklist.getAttempt | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `POST /api/v1/tasks/{taskId}/claim` | worklist.claim | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `POST /api/v1/tasks/{taskId}/complete` | worklist.complete | 200, 400, 401, 403, 404, 409, 413, 415, 422, 500, 503 |
| `GET /api/v1/tasks/{taskId}/history` | worklist.history | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `POST /api/v1/tasks/{taskId}/release` | worklist.release | 200, 400, 401, 403, 404, 409, 413, 415, 500, 503 |
| `GET /api/v1/worklist` | worklist.list | 200, 400, 401, 403, 409, 413, 415, 500, 503 |

Worklist `dueAt` reflects the earliest active interrupting deadline that can withdraw a task.
Authorized historical reads keep the withdrawn task and its audit event. The outer timeout task shows its own effective deadline.
See the [HTTP task deadline contract](/specification/http-task-assignment/#task-deadlines).

## Script Tasks

The server advertises `script-task-expression` for the Getriebe dialect.
Set `GETRIEBE_JAVASCRIPT_SCRIPT_TASKS=true` to enable `script-task-javascript` and accept `text/javascript` models.
Set `GETRIEBE_JAVASCRIPT_SCRIPT_TIMEOUT_MS` to configure JavaScript execution time. The default is 100 ms.
When composing with `makeServer`, supply `javascriptScripts: { timeoutMs: 100 }`.

Preflight reports an unavailable language, invalid script syntax or invalid port binding at the BPMN task.
An evaluation failure appears in the instance detail and administrative problem list with a problem type URI ending in `/script-task-error`.
The server applies a successful typed output and its continuation in the same transaction, using the instance’s deployed version.

Enable JavaScript only for models approved as application code.
See [Script Task modeling](/guides/modeling/#evaluate-a-script-task) and the [execution contract](/specification/mvp/#wf-013--script-task).
