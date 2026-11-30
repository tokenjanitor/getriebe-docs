# Getriebe BPMN Feature Catalogue

> Draft. This catalogue is being developed as part of the experimental Getriebe study. An entry does not by itself claim that any implementation supports the feature or conforms to the whole BPMN standard.

This document is a curated index of BPMN concepts relevant to Getriebe. The reference standard is [Business Process Model and Notation (BPMN), version 2.0.2](https://www.omg.org/spec/BPMN/2.0.2/PDF). Each developed entry should identify the relevant version and specific standard references, its Getriebe contract and any applicable restrictions, deviations or extensions.

## Concept families

### Start and end events

Model and execution concepts for starting a process and ending flows, including distinctions between the supported event types.

### Sequence flow

Connections that describe control flow between BPMN flow elements.

### Exclusive and parallel gateways

Decision, merge, parallel branching and synchronization concepts, including the ordering and join semantics specified for the supported cases.

### User and service tasks

Activities representing human work and service work, respectively, subject to the execution contracts defined by Getriebe.

### Resources and potential owners

Resources and potential-owner references used to express who may perform supported human work.

### Loops

Activity loop characteristics and cycles expressed by sequence flows; these are distinct modeling forms.

## Relationship to patterns and implementation status

The [capability profile](../specification/capabilities.md) records
implementation status. The [MVP specification](../specification/mvp.md)
defines the observable contracts. Section and table references below refer
to the BPMN 2.0.2 standard linked above.

## BPMN-001 — None Start Event

An explicit None Start Event is the start trigger for the base profile. See
§10.5.2 and Table 10.84, and
[WF-002](../specification/mvp.md#wf-002--structured-model).

## BPMN-002 — None End Event

A None End Event completes its incoming path. Multiple ends can preserve
different outcomes and a parallel path can continue after another reaches an
end. The profile requires one incoming Sequence Flow per end and excludes
other End Event types, including Terminate. See §10.5.3 and Table 10.88, and
[WF-006](../specification/mvp.md#wf-006--completion).

## BPMN-003 — Sequence Flow

The profile restricts activities to at most one input and one output and
rejects duplicate edges between the same endpoints. The supported conditional
routing evaluates Sequence Flow conditions at exclusive splits. See §8.4.13
and Table 8.51, and [PAT-001](workflow-patterns.md#pat-001--sequence).

## BPMN-004 — Exclusive Gateway

The profile supports separate XOR split and join gateways. A split evaluates
non-default conditions in order and uses the first match. The default is
considered only when none matches. See §10.6.2 and §13.4.2, Table 13.2, and
[WF-003](../specification/mvp.md#wf-003--exclusive-routing).

For Getriebe XML interoperability, a present `outgoing` list must list all
outgoing flow references consistently. When two or more conditional
non-default outputs exist, their relative order in the references must agree
with the relative order of the referenced `sequenceFlow` definitions. Ignore
the default when comparing the orders. With no `outgoing` list, the definition
order supplies the order. This is a Getriebe compatibility rule for XML
exchange. An inconsistent order is diagnosed at deployment.

## BPMN-005 — Parallel Gateway

The profile supports separate AND split and join gateways. Each branch runs
after a split and the join waits for one token on each incoming branch.
Parallel branches can also end individually within the structured profile.
See §10.6.4 and §13.4.1, Table 13.1, and
[WF-004](../specification/mvp.md#wf-004--parallel-routing).

## BPMN-006 — User Task

An eligible owner claims a role-pool task and provides a result. A personal
task is directly assigned to the selected account. The profile supports a
modeled role, a selected person, or both. See §10.3.3, Human Interactions, and
[WF-007](../specification/mvp.md#wf-007--human-work).

## BPMN-007 — Service Task

BPMN 2.0.2 describes the Service Task and optional Operation reference in
§10.3.3, Table 10.8. A Service Task may reference an Operation of a local
BPMN Interface through `operationRef`. The Operation's Messages and
explicit Errors, structured I/O and interrupting Error Boundary Event
use standard BPMN. Getriebe binds the implementation through a
registered handler or connector. The implementation binding, HTTP
fault rules and attempt states are Getriebe extensions. See
[WF-008](../specification/mvp.md#wf-008--service-work) and the
[Operation profile](../specification/mvp.md#bpmn-service-operations-and-declared-faults).

## BPMN-008 — Resource and Potential Owner

A User Task may refer to one model-local Resource through Potential Owner.
In the standard server composition the Resource ID identifies the stable
role key by convention. A User Task may also specify one Human Performer
whose Resource Assignment Expression is a Formal Expression. The profile
accepts a reference to one declared string process field; its value is the
Getriebe account ID resolved when the task activates. It accepts both
`formalExpression` and `expression` with `xsi:type="tFormalExpression"`.
At least one of Potential Owner and Human Performer is required.

**Getriebe profile rule:** the account-ID interpretation and the requirement
that the selected person also hold the modeled Potential Owner role, when one
is present, are Getriebe-specific semantics. They do not follow as universal
authorization rules from BPMN and cannot be assumed in another engine. The
profile rejects other resource expressions rather than silently ignoring them.
Its explicit invalid-account error and transition handling are Getriebe
runtime policy, rather than a general BPMN interoperability promise.
External Resource references, several potential owners, external account
identities and complex resource expressions are outside the profile. See
§8.4.12 and §10.3.4, Human Interactions, and
[RES-002](../specification/mvp.md#res-002--role-changes-and-references).

## BPMN-009 — Standard Loop Characteristics

The profile supports Standard Loop Characteristics on User and Service
Tasks, with before/after condition checks and an optional iteration maximum.
A structured Sequence Flow cycle with exclusive routing is a distinct
modeling form. See [BPMN-013](#bpmn-013--parallel-multi-instance-user-task)
for the separate Multi-Instance form.
See §10.3.8 and Table 10.28, and
[WF-005](../specification/mvp.md#wf-005--iteration).

## BPMN-010 — Data association and expression

Task inputs and outputs use explicit BPMN Data Associations within a limited
typed data contract. A direct field assignment can work without an
expression. The Getriebe expression dialect has its own language identifier.
The profile rejects unsupported expression languages and never reinterprets an
expression declared or defaulted to XPath as a Getriebe expression.
See §8.4.6 and §10.4, including Table 10.63, and
[DATA-001](../specification/mvp.md#data-001--scalar-values) and
[DATA-003](../specification/mvp.md#data-003--expressions).

## BPMN-011 — XML interchange and diagram

A deployment contains one BPMN Definitions document and exactly one
executable process. The server retains the submitted BPMN XML, including
diagram information when present. Diagram information is optional for
execution. The server diagnoses unsupported executable semantics. See
§8.2.1 and Chapter 12, and
[API-001](../specification/mvp.md#api-001--deployment-and-versions).

## BPMN-012 — Interrupting Boundary Timer

BPMN 2.0.2 defines an interrupting Boundary Event that cancels its attached
Activity and follows the event's outgoing Sequence Flow. A Timer Event
Definition can use `timeDuration`. The default for `cancelActivity` is
`true`. See §8.4.6, Tables 10.90–10.92 and 10.101–10.102, and §13.4.3 of
the [BPMN specification](https://www.omg.org/spec/BPMN/2.0.2/PDF).

The Getriebe profile supports one interrupting Boundary Timer on a User Task
or an [embedded Sub-Process](#bpmn-019--interrupting-boundary-timer-on-a-sub-process).
The timer has no incoming Sequence Flow and exactly one unconditional
outgoing Sequence Flow. Its path stays within the attached activity's structured
region. The regular and timer paths may converge at an XOR merge or reach
separate ends under the normal routing rules. Every possible path within a
synchronized AND branch must reach its join. The timer may recur on a new
activation in a graph loop. A timer on a task with Standard Loop
Characteristics is outside this profile.

Use a `timeDuration` string literal in the [Getriebe expression dialect](../specification/expression-dialect.md).
Declare its language on Definitions or override it on `timeDuration` with
`xsi:type="bpmn:tFormalExpression"`. The literal uses ISO 8601 days, hours,
minutes and seconds, with up to three fractional digits on seconds. A day
is 24 elapsed hours. Examples are `"PT48H"`, `"P1DT12H"` and `"PT0.5S"`.
The duration range is 1 through 315,537,897,599,999 milliseconds, subject to
the absolute due-time range at activation. The profile excludes calendar
units, negative and zero durations, dynamic expressions, `timeDate`, and
`timeCycle`. The separate [non-interrupting profile](#bpmn-025--non-interrupting-boundary-timer-on-a-user-task)
uses the same duration syntax. The dialect is a Getriebe
interoperability constraint expressed through BPMN's standard language
declaration. See [WF-009](../specification/mvp.md#wf-009--interrupting-user-task-deadline).

<a id="bpmn-013--parallel-multi-instance-user-task"></a>

## BPMN-013 — Multi-Instance User Task

BPMN 2.0.2 defines loop data references and local input and output items
on Multi-Instance Loop Characteristics. Task input/output specification
and direct Data Associations connect the collection ports to process
data. A Potential Owner can reference a Resource and bind a value to a
declared Resource Parameter. See §§10.3.1, 10.3.4, 10.3.8 and 13.3.7 of
the [BPMN specification](https://www.omg.org/spec/BPMN/2.0.2/PDF).

Getriebe supports `isSequential="true"` for sequential User Tasks.
`isSequential="false"` and an omitted setting use parallel execution.
Both modes use `behavior="All"` or its BPMN default. A model declares one string
collection input, one boolean collection output and the corresponding
scalar local items. Use `loopDataInputRef` and `loopDataOutputRef` to
reference the task ports. The collection Item Definitions use
`isCollection="true"` with `xsd:string` or `xsd:boolean` as the
`structureRef`. The task may also read shared scalar inputs.
The result field belongs to that activity and can be consumed on paths
that all pass through it. Parallel branches may not write inputs of an
open round.

Declare exactly one Potential Owner. For a fixed role, its `resourceRef`
directly names an unparameterized Resource. For a lookup, refer to a
Resource with one string parameter and bind that parameter with a formal
expression in the [Getriebe dialect](../specification/expression-dialect.md).
The expression maps the local input item to a declared unparameterized
Resource. Getriebe resolves those Resource IDs to matching server role keys
at deployment. The Resource that declares the lookup parameter needs no
server role. Worklist eligibility uses current role membership.

Both modes process the full input list. Loop cardinality expressions,
`completionCondition`, personal recipients and Boundary Timers directly
on the Multi-Instance task are outside the profile. An interrupting timer
on an enclosing Sub-Process can withdraw the round. See
[WF-010](../specification/mvp.md#wf-010--multi-instance-user-task).

## BPMN-014 — Embedded Sub-Process

Use BPMN `subProcess` for a graph embedded in another graph. Each scope
has an explicit None Start Event, at least one supported End Event and
its own Sequence Flows. A None End Event closes its own path. The
activity completes when all its internal paths and work end. Expanded
and collapsed diagrams describe the same executable graph. The Modeler
uses the native bpmn-js controls for both forms.

Data Objects and their direct typed Task Data Associations can connect
an internal activity to visible fields in its own or enclosing scope.
The Sub-Process activity itself has one incoming and one outgoing flow.
It supports a fixed interrupting Boundary Timer as described below. Task I/O
ports, Standard Loops and Multi-Instance characteristics are outside this profile. See
[WF-011](../specification/mvp.md#wf-011--embedded-sub-process),
[DATA-006](../specification/mvp.md#data-006--scoped-data) and the
[BPMN specification, §§10.3.5, 10.4 and 13.3.4](https://www.omg.org/spec/BPMN/2.0.2/PDF).

## BPMN-015 — Business Rule Task with embedded decision

Use a BPMN `businessRuleTask` with one incoming and one outgoing Sequence
Flow. Declare one decimal input and one string-list output in its I/O
specification and use direct Data Associations to visible fields. The
DMN input expression names the input port and has FEEL type `number`.
The DMN output name matches the output port and refers to a local DMN
item definition with `typeRef` equal to `string` and `isCollection` true.

The Getriebe extension stores a complete DMN 1.3 XML document as the text
body of `getriebe:decisionTable` inside the task's BPMN
`extensionElements`. The extension namespace is
`https://tokenjanitor.github.io/getriebe/bpmn/extensions/v1`. Escaped XML
text and CDATA produce the same payload. Exporting the BPMN model preserves
the table and its bindings. Deployment publishes them as one version.

The profile covers one Unique decision table with identified rules,
fixed decimal intervals and literal string lists. The intervals must
cover the input domain without gaps or overlaps. A Business Rule Task
in this profile uses ordinary sequence flow for re-entry and has no
task-loop characteristics. See [WF-012](../specification/mvp.md#wf-012--business-rule-task),
[BPMN 2.0.2, §§8.3.3, 10.3.3 and 13.3.3](https://www.omg.org/spec/BPMN/2.0.2/PDF)
and [DMN 1.3, §§8.2.11 and 10.3.2](https://www.omg.org/spec/DMN/1.3).

## BPMN-016 — Script Task

Use the standard BPMN `scriptTask` element with its `scriptFormat`
attribute and inline `script` element. Declare input ports and exactly one result port
in the I/O specification. Bind them to visible fields with direct Data
Associations of matching types. Use one incoming and one outgoing
Sequence Flow. Re-enter through ordinary sequence flow.

The engine checks port bindings, the enabled language and script source
before deployment. Getriebe uses `application/vnd.getriebe.expression-v1`
for its expression dialect and `text/javascript` for explicitly enabled
JavaScript. Both formats use the execution and persistence rules in
[WF-013](../specification/mvp.md#wf-013--script-task).
[BPMN 2.0.2, §§10.3.3, 10.4.1 and 13.3.3](https://www.omg.org/spec/BPMN/2.0.2/PDF),
[RFC 9239, §6.1.1](https://www.rfc-editor.org/rfc/rfc9239.html#section-6.1.1).

## BPMN-017 — Intermediate Timer Catch Event

Use an `intermediateCatchEvent` with one `timerEventDefinition` and one
`timeDuration` in the [fixed-duration profile](#bpmn-012--interrupting-boundary-timer).
Connect one incoming and one outgoing Sequence Flow. Its wait begins when
control reaches the event. The model requires the `intermediate-timer`
capability.

## BPMN-018 — Terminate End Event inside a Sub-Process

Use an `endEvent` with one `terminateEventDefinition` inside an embedded
Sub-Process. Enter it with one Sequence Flow. The runtime withdraws this
scope's outstanding work, including nested work. The process continues
through the regular Sequence Flow leaving the Sub-Process. The model
requires `terminate-end`.

## BPMN-019 — Interrupting Boundary Timer on a Sub-Process

Use an interrupting [Boundary Timer](#bpmn-012--interrupting-boundary-timer)
with `attachedToRef` referencing the embedded Sub-Process in the same graph.
The timer starts when the scope activates. Its outgoing flow stays in the
enclosing graph and is enabled after scope withdrawal. The model requires
`subprocess-boundary-timer` in addition to `boundary-timer`.

These events use standard BPMN XML. See the [BPMN 2.0.2 specification](https://www.omg.org/spec/BPMN/2.0.2/PDF)
and [Getriebe's execution contract](../specification/mvp.md#wf-014--intermediate-waits-and-sub-process-withdrawal).

## BPMN-020 — Call Activity

Use `callActivity` with a namespace-qualified `calledElement` and one
incoming and one outgoing Sequence Flow. Add a Definitions `import` for
the target namespace. Set its `location` to the BPMN document location
and its `importType` to `http://www.omg.org/spec/BPMN/20100524/MODEL`.
The target document has one executable process.

Both the activity and the target process declare matching
`ioSpecification` ports with one InputSet and one OutputSet.
Use direct Data Associations at the call to map its ports to local fields.
Use process port IDs as typed fields inside the called process.
The server resolves the QName and records the target version as specified in
[WF-015](../specification/mvp.md#wf-015--call-activity).
An interrupting Boundary Timer on a Call Activity uses the same withdrawal
capabilities as a [scope deadline](#bpmn-019--interrupting-boundary-timer-on-a-sub-process).

[BPMN 2.0.2, §§8.2.2–8.2.3, 10.3.6, 10.4 and 13.3](https://www.omg.org/spec/BPMN/2.0.2/PDF).

## BPMN-021 — Explicit BPMN Error

An Error End Event throws a BPMN Error. An interrupting Error Boundary
Event on a Call Activity catches the nearest matching Error propagating
from its active called scope. The Error Event Definitions use `errorRef`
to reference a local Error declaration in each BPMN file. Getriebe matches
the `errorCode` across those documents and requires a distinct nonempty
code for each handler on an activity. An Error Boundary Event on a Service
Task handles a fault declared by its Operation and takes precedence over
enclosing Call Activities. Catch-all handlers, error payloads, Error
Event Sub-Processes and catches on other activities are outside this profile.

Getriebe ends an instance with a process problem when the Error is
unhandled. Successful returns use the call's regular output bindings.
See [WF-016](../specification/mvp.md#wf-016--explicit-bpmn-errors-in-calls).

[BPMN 2.0.2, §§8.4.3, 10.5.3–10.5.6 and 13.5.3](https://www.omg.org/spec/BPMN/2.0.2/PDF).

## Scope boundaries

The MVP also excludes start timers, message triggers, other intermediate
and boundary events, inclusive gateways, Event Sub-Processes, Ad-Hoc
Sub-Processes and Transactions. The Call Activity profile invokes
separately deployed executable processes.
Use the [workflow pattern catalogue](workflow-patterns.md) for relationships
between BPMN modeling constructs and reusable workflow concepts.


## BPMN-022 — Message Start Event

A top-level message trigger identifies a versioned Message by namespace
and XML ID. The Message, ItemDefinition, XSD Import and event output
associations are standard BPMN elements. The version suffix, flat scalar
payload profile and version selection are Getriebe rules. See BPMN 2.0.2
§§8.2.2–8.2.3, 8.4.10–8.4.11, 10.4 and 10.5.2, and
[WF-017](../specification/mvp.md#wf-017--versioned-message-start).

## BPMN-023 — Send Task and correlated Message Catch Event

Use a Send Task, an Intermediate Message Catch Event, two Message Flows
and one Conversation with a CorrelationKey. One CorrelationProperty
extracts a required string from each Message. The wire model uses
standard Data Associations and Assignments for the payload. The Getriebe
profile provides adapter registration, buffering and durable receipts.
See BPMN 2.0.2 §§9.4–9.5, 10.3.3, 10.4 and 10.5.4, and
[WF-018](../specification/mvp.md#wf-018--send-and-correlate-a-reply).

## BPMN-024 — Event-Based Gateway

The supported non-instantiating exclusive form waits for a Message Catch
Event or a Timer Catch Event with a fixed positive duration. Its two
unconditional paths each lead to a catch with no other incoming flow.
The server stores one committed winner for the wait. See BPMN 2.0.2
§10.6.6 and [WF-019](../specification/mvp.md#wf-019--message-or-timer).

## BPMN-025 — Non-interrupting Boundary Timer on a User Task

A standard Boundary Event with `cancelActivity="false"` starts a path in the
containing scope while its attached User Task stays active. The dashed
double circle denotes the non-interrupting mode. See the Timer Event
and Boundary Event rules in [BPMN 2.0.2](https://www.omg.org/spec/BPMN/2.0.2/PDF),
§§10.5.3–10.5.4 and 13.3.4.

Use one Timer Event Definition with the fixed positive `timeDuration`
from [BPMN-012](#bpmn-012--interrupting-boundary-timer). Attach it to a
regular User Task on the same process level. The event needs one
unconditional outgoing Sequence Flow and no incoming Sequence Flow.
The single-timer-per-activity limit applies to both modes. Standard Loop
and Multi-Instance Characteristics on the attached task are outside this
profile. A graph loop can revisit the User Task and schedule a new
reminder. The additional path can finish independently.

The import requires `boundary-timer` and `non-interrupting-boundary-timer`. See the
[execution contract](../specification/mvp.md#wf-020--one-shot-user-task-reminder).
