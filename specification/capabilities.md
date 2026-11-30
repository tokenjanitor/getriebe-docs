# Getriebe MVP capability profile

This table identifies capabilities in the experimental profile, including
optional extensions, and the requirements they carry. Each capability starts at contract revision 1
for this experimental specification. Implementations advertise the
capability ID and applicable contract revision for the configuration actually
running. A different observable contract needs a distinct capability or
revision. Restart protection applies to supported durable configurations.

| Capability | Required contract | Profile limits |
| --- | --- | --- |
| CAP-001 Petri firing | [NET-001](mvp.md#net-001--firing) | Standalone net operation. |
| CAP-002 Structured control flow | [WF-001 to WF-006](mvp.md#workflow-control), [BPMN-001 to BPMN-005 and BPMN-009](../catalogues/bpmn-features.md), [PAT-001 to PAT-006](../catalogues/workflow-patterns.md) | Separate XOR/AND split and join, restricted graph loops and task loops. |
| CAP-003 Typed process data and expressions | [DATA-001 to DATA-003](mvp.md#process-data), [BPMN-010](../catalogues/bpmn-features.md#bpmn-010--data-association-and-expression) | Named fields, four scalar types and the explicitly identified Getriebe dialect. |
| CAP-004 Human work and role claims | [WF-007](mvp.md#wf-007--human-work), [RES-001 to RES-003](mvp.md#resources-and-audit), [BPMN-006 and BPMN-008](../catalogues/bpmn-features.md), [PAT-007 to PAT-009](../catalogues/workflow-patterns.md#pat-007--role-based-allocation) | A role pool or a personally assigned account; personal assignment may also require one role. |
| CAP-005 Registered service handlers | [WF-008](mvp.md#wf-008--service-work), [BPMN-007](../catalogues/bpmn-features.md#bpmn-007--service-task) | Handler registration and Getriebe model binding. |
| CAP-006 Transactional task results | [DATA-004](mvp.md#data-004--attempt-isolation), [STORE-001](mvp.md#store-001--atomic-changes), [PAT-010](../catalogues/workflow-patterns.md#pat-010--version-checked-task-data) | Scope is the shared transaction and relevant data set versions. |
| CAP-007 Durable server operation | [STORE-002 and STORE-003](mvp.md#persistence) | SQLite and PostgreSQL. Orderly restart. |
| CAP-008 Versioned deployment and process access | [API-001 to API-004](mvp.md#server), [BPMN-011](../catalogues/bpmn-features.md#bpmn-011--xml-interchange-and-diagram) | One executable process per document. |
| CAP-009 Model checks | [CHECK-001 and CHECK-002](mvp.md#model-checking) | The result states the scope and limits of each property check. |
| CAP-010 Interrupting User Task deadlines | [WF-009](mvp.md#wf-009--interrupting-user-task-deadline), [BPMN-012](../catalogues/bpmn-features.md#bpmn-012--interrupting-boundary-timer) | One interrupting fixed-duration timer per User Task. The import capability ID is `boundary-timer`. |
| CAP-011 Parallel Multi-Instance User Tasks | [WF-010](mvp.md#wf-010--parallel-multi-instance-user-task), [DATA-005](mvp.md#data-005--collections), [BPMN-013](../catalogues/bpmn-features.md#bpmn-013--parallel-multi-instance-user-task), [PAT-012](../catalogues/workflow-patterns.md#pat-012--multiple-instances-with-a-priori-run-time-knowledge) | Fixed ordered string input, one boolean per role-bound member and completion of every member. The import capability ID is `parallel-multi-instance`. |
| CAP-012 Embedded Sub-Process | [WF-011](mvp.md#wf-011--embedded-sub-process), [DATA-006](mvp.md#data-006--scoped-data), [BPMN-014](../catalogues/bpmn-features.md#bpmn-014--embedded-sub-process), [PAT-013](../catalogues/workflow-patterns.md#pat-013--implicit-termination) | Ordinary embedded scopes with explicit None events, own Sequence Flows and typed local and ancestor bindings. The import capability ID is `embedded-subprocess`. |
| CAP-013 Business Rule Task with embedded decision | [WF-012](mvp.md#wf-012--business-rule-task), [BPMN-015](../catalogues/bpmn-features.md#bpmn-015--business-rule-task-with-embedded-decision) | One DMN 1.3 Unique table, exact decimal intervals and one ordered string-list result. The import capability ID is `business-rule-task`. |
| CAP-014 Getriebe expression Script Task | [WF-013](mvp.md#wf-013--script-task), [BPMN-016](../catalogues/bpmn-features.md#bpmn-016--script-task) | Typed automatic expression result. Import capability `script-task-expression`. |
| CAP-015 JavaScript Script Task | [WF-013](mvp.md#wf-013--script-task), [BPMN-016](../catalogues/bpmn-features.md#bpmn-016--script-task) | Synchronous JavaScript function body in a fresh timed Node context. Explicit opt-in. Import capability `script-task-javascript`. |
| CAP-016 Confirmation reminders and scope withdrawal | [WF-014](mvp.md#wf-014--intermediate-waits-and-sub-process-withdrawal), [BPMN-017 to BPMN-019](../catalogues/bpmn-features.md#bpmn-017--intermediate-timer-catch-event), [PAT-014](../catalogues/workflow-patterns.md#pat-014--cancel-region-for-an-embedded-scope) | One-shot Intermediate Timer Catch Events, Terminate End Events inside embedded scopes, and interrupting Boundary Timers on embedded scopes. |
| CAP-017 Call Activity | [WF-015](mvp.md#wf-015--call-activity), [BPMN-020](../catalogues/bpmn-features.md#bpmn-020--call-activity) | Separate deployed processes, required typed ports, pinned target versions and durable scope withdrawal. The import capability ID is `call-activity`. |
| CAP-018 Explicit BPMN Errors | [WF-016](mvp.md#wf-016--explicit-bpmn-errors-in-calls), [BPMN-021](../catalogues/bpmn-features.md#bpmn-021--explicit-bpmn-error) | Optional extension. Local Error references, exact codes, Error End Events and interrupting catches on Call Activities. Import capability `bpmn-error`. |
| CAP-019 Versioned Message Start | [WF-017](mvp.md#wf-017--versioned-message-start), [API-005](mvp.md#api-005--message-delivery-and-receipt), [BPMN-022](../catalogues/bpmn-features.md#bpmn-022--message-start-event) | Top-level Message Start Events, local XSD imports and exact type grants. Import capability `message-start`. |
| CAP-020 Correlated messages | [WF-018](mvp.md#wf-018--send-and-correlate-a-reply), [BPMN-023](../catalogues/bpmn-features.md#bpmn-023--send-task-and-correlated-message-catch-event) | Registered typed adapter, one required string correlation value and one reserved reply per exchange. Import capability `correlated-messages`. |
| CAP-021 Message or timer | [WF-019](mvp.md#wf-019--message-or-timer), [BPMN-024](../catalogues/bpmn-features.md#bpmn-024--event-based-gateway) | Exclusive two-way wait with a one-shot relative timer and durable winner. Import capability `message-or-timer`. |
| CAP-022 BPMN Service Operations | [WF-008](mvp.md#wf-008--service-work), [BPMN-007](../catalogues/bpmn-features.md#bpmn-007--service-task) | Local Operations, structured XSD Messages and explicit Errors. Import capability `service-operation`. |
| CAP-023 HTTP service faults | [HTTP fault mapping](mvp.md#http-fault-mapping) | Version 1 HTTP connector, explicit status and top-level exact JSON string matching. Import capability `http-service-fault`. |
| CAP-024 Non-interrupting User Task reminder | [WF-020](mvp.md#wf-020--one-shot-user-task-reminder), [BPMN-025](../catalogues/bpmn-features.md#bpmn-025--non-interrupting-boundary-timer-on-a-user-task) | One fixed-duration Boundary Timer per regular User Task. Import capability `non-interrupting-boundary-timer`. |
| CAP-025 Sequential Multi-Instance User Task | [WF-010](mvp.md#wf-010--multi-instance-user-task), [BPMN-013](../catalogues/bpmn-features.md#bpmn-013--multi-instance-user-task) | One current member per round, opening in input order and publishing only after all members complete. Import capability `sequential-multi-instance`. |
| CAP-026 Fixed roles for Multi-Instance User Tasks | [WF-010](mvp.md#wf-010--multi-instance-user-task), [BPMN-013](../catalogues/bpmn-features.md#bpmn-013--multi-instance-user-task) | One declared Potential Owner role for every member. Import capability `multi-instance-fixed-role` in addition to the selected execution mode. |

The TypeScript server advertises `personal-assignment` separately from
`user-task`; a model with a Human Performer requires both capabilities.

## Implementation status

A row in the profile records a target. Use this separate status index to
record the implementation, identifiable release or revision, effective
configuration, supported subset, and evidence. The runtime's
[capability report](mvp.md#api-004--capability-report) and deployment checks
govern concrete execution.

| Implementation | Capability IDs | Revision and configuration | Status |
| --- | --- | --- | --- |
| TypeScript study | CAP-001 to CAP-009 | Local source revision `c5fde08cc3f6cc6a6ab2175bbe6f601090db1317`; standard SQLite and PostgreSQL configurations | Implemented for the recorded subset and tested combinations. See the [evidence index](evidence.md#historical-typescript-evidence-revision) for scope, results and open properties. |
| TypeScript study | CAP-010 | Source revision `4323d3cb4f068464d01161b6f02428d0ec1cb1a1`; BPMN import and embedded Workflow | Implemented and tested in the embedded configuration. See the [timer evidence](evidence.md#embedded-boundary-timer-evidence). |
| Effect server | CAP-010 | Source revision `474a03a5c8f10976e8edf6d9994fac95a6e3009f`; SQLite and PostgreSQL with freshly initialized schemas | Automatic deadline processing, durable restart and task withdrawal. See the [server deadline evidence](evidence.md#server-deadline-evidence). |
| TypeScript library and Effect server | CAP-011 | Source revision `299b64b702436c1920f7ed7c55cdc91625121fb5`; SQLite and PostgreSQL 18.7 | Full parallel synchronization and durable votes. The [parallel review evidence](evidence.md#parallel-review-evidence) records the tested two- and three-item configurations and the Modeler and Worklist revisions. |
| TypeScript Workflow, Effect server and Modeler | CAP-012 | Runtime revision `23ce22cd3b5dcf06cf3b550c5da2ccb511fdd706`; SQLite and PostgreSQL 18.7; Chromium Modeler | Nested execution, local data, timer/review recovery and native diagram roundtrip. See the [Sub-Process evidence](evidence.md#embedded-sub-process-evidence) for the exact browser and example revisions. |
| TypeScript Workflow, Effect server and Modeler | CAP-013 | TypeScript source revision `290f2391d8170d0a0fbdf01d2eb6142de7ea3842`; SQLite, PostgreSQL 18.7 and Chromium | Typed automatic decisions, version-bound recovery and native table editing. See the [decision-table evidence](evidence.md#embedded-decision-table-evidence). |
| TypeScript Workflow, Effect server and Modeler | CAP-014 and CAP-015 | Source revision `bb0797487490d8b6ac0351772a667c000ea0fb7f`; SQLite, PostgreSQL 18.7, Chromium and explicitly enabled Node JavaScript | Typed automatic evaluation and committed continuation. See [Script Task evidence](evidence.md#script-task-evidence) for the Modeler revision and tested configurations. |
| TypeScript Workflow, Effect server, Modeler and Worklist | CAP-016 | TypeScript revision `00d144dd892c7fac336ddab43d477db2f9504b43`. SQLite and PostgreSQL 18.7, Chromium and the React Worklist. | See the [confirmation scope evidence](evidence.md#confirmation-scope-evidence) for the tested source combination, XML and recovery cases. |
| TypeScript Workflow, Effect server and Modeler | CAP-017 | See the source revisions, SQLite and PostgreSQL configurations, and Chromium integration in the [Call Activity evidence](evidence.md#call-activity-evidence). | Version-bound calls with typed return, nested scopes, and native online and offline editing. |
| TypeScript Workflow, Effect server, Modeler and Getriebe Admin | CAP-018 | SQLite, PostgreSQL 18.7 and Chromium. See the [BPMN Error evidence](evidence.md#bpmn-error-evidence) for exact revisions. | Error routing through the active call chain, durable withdrawal, failed instances and native authoring. |
| TypeScript Workflow, Effect server and Modeler | CAP-019 to CAP-021 | SQLite, PostgreSQL and Chromium. See the [message evidence](evidence.md#bpmn-message-evidence) for exact revisions and configurations. | Versioned starts, dispatch and reply correlation, atomic message-or-timer selection and native online and offline editing. |
| TypeScript Workflow, Effect server, Modeler and Getriebe Admin | CAP-022 and CAP-023 | SQLite, PostgreSQL 18.7 and Chromium. See the [service fault evidence](evidence.md#modeled-service-fault-evidence) for exact revisions. | Native Operation and connector authoring, exact error routing, durable outcomes, and the local delivery reservation walkthrough. |
| TypeScript Workflow, Effect server, Modeler and Worklist | CAP-024 | SQLite, PostgreSQL and Chromium. Source revisions and configuration are under [one-shot Boundary Timer evidence](evidence.md#one-shot-boundary-timer-evidence). | One-shot reminder scheduling and history, durable scope precedence, native BPMN editing and both packaged order variants. |
| TypeScript Workflow, Effect server, Modeler and Worklist | CAP-025 and CAP-026 | SQLite, PostgreSQL and Chromium. See [sequential review evidence](evidence.md#sequential-review-evidence) for source revisions and test limits. | Ordered sequential opening, fixed roles and item lookups in both modes, native BPMN editing and the three-position Worklist walkthrough. |

See the [evidence index](evidence.md) for proof and test status. Delivery of a
capability does not itself change the recorded coverage of any property.

The [deadline example integration](evidence.md#deadline-example-integration)
records the Modeler, Worklist and Effect-server revisions used together.
