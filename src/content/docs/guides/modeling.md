---
title: Model, validate, and deploy
description: Manage BPMN versions, process data, and task bindings.
sidebar:
  order: 2
---

Use the [Modeler tutorial](/tutorials/model-a-process/) to learn the editor.
This guide covers decisions you make when preparing a model for a server.

## Validate the exact model

Connect the Modeler to the server and choose **Validate**, or send the exact
BPMN XML as `Content-Type: application/xml` to
`POST /api/v1/model-validations`. Preflight leaves the stored versions
unchanged. It can identify unsupported structure, missing runtime
capabilities, unresolved roles or handlers, and behaviour findings.

Read the structural diagnostics and each behaviour result. A reported
counterexample is a concrete path in the analysis model. An unknown result
means the analysis could not determine the property under its bounds or
abstraction. An explicit blocker prevents deployment. Inspect any unknown
before using the model in a scenario that depends on the property.

## Manage versions

Choose **Validate and deploy**, or send the XML to `POST /api/v1/deployments`
with model-management permission. The server validates again and creates a
new version only on success. The BPMN target namespace and process ID
identify the model. Every successful deployment under that identity creates
a distinct version, including when the XML is identical.

Use `GET /api/v1/models/{modelId}/versions?includeArchived=true` to list
versions visible to a model manager. Archive with
`POST /api/v1/model-versions/{versionId}/archive` and restore eligibility
with `POST /api/v1/model-versions/{versionId}/reactivate`. Both take no
body. Archive stops new starts on that version while existing instances
keep it. Inspect the versions before repeating a deployment whose response
was lost.

## Map process data deliberately

Declare scalar fields, then map task inputs and outputs directly to fields of
the matching type. Long and decimal values use exact strings at the HTTP
boundary. An unset field and a value of the wrong type have different
consequences. An activity can wait for required input. An expression can
also fail when evaluated against invalid or missing data.

At an exclusive split, put a condition on each non-default route. Getriebe
tests those routes in declared order. Use an unconditioned default to
handle the case where every evaluated condition is false. See the
[expression dialect](/specification/expression-dialect/) for syntax.

## Route human work

Set a User Task's **Potential owner role** to offer the task to eligible
members of that role. The server resolves the key at deployment, then
checks membership before a claim. Use **Assigned person field** for a
direct personal assignment. The field contains the account ID. If you also
specify a role, the selected person must satisfy that requirement at
assignment time. Personal work appears already assigned. Follow the
[task assignment contract](/specification/http-task-assignment/) when
implementing clients that handle both modes.

## Model an embedded Sub-Process

Choose **Create expanded sub-process** in the palette. Connect its outer
Sequence Flows to the Sub-Process shape. Inside, add one None Start Event
and at least one None End Event. Parallel paths can each reach a separate
end. The surrounding flow continues after every internal path and activity
has finished. Try both orders in the [WCP-11 example](/concepts/patterns/#implicit-termination-wcp-11).

Use the native change-element menu to switch to a collapsed Sub-Process.
Open it with the drill-down arrow. In the properties panel, **Local
fields** declares data for that execution. Internal task bindings can
select those fields and fields from enclosing scopes. When the process
enters the Sub-Process again, it gets fresh local values. See the
[embedded Sub-Process contract](/specification/mvp/#wf-011--embedded-sub-process).

## Configure a parallel review

Download [Order approval with parallel reviews and a confirmation deadline](/examples/order-approval-with-reviews-and-deadline.bpmn).
Open it in the Modeler and select **Review order** inside **Review round**. The parallel marker
identifies the single activity that produces all of the review tasks.
In **Parallel review**, inspect the `reviewKinds` string list, each local
`reviewKind`, the local Boolean `reviewVote`, and the `reviewVotes` Boolean
list. The mapping assigns `budget`, `einkauf`, and `compliance` to the
`budget-reviewer`, `purchasing-reviewer`, and `compliance-reviewer` roles.
For a new model, declare `reviewKinds` in **Process fields** and
`reviewVotes` under **Local fields** inside **Review round**. Add the
target Resources under **Roles** and set the mappings in **Parallel
review**. **Evaluate votes** uses the demo's `all-reviews-approved` handler.
It reads the local votes and writes `approved` in the enclosing process.
The outer gateway reads that Boolean after the round has finished.

The model version binds all three target role keys. Deploy it with those
roles plus `requester`, `reviewer`, and `senior-reviewer`. The Resources
that define permissions for individual reviewers are role targets. The
parameterized Resource named **Review team** holds the binding and needs
no server role.

With the [in-memory demo](/getting-started/) running, download
[the example runner](/examples/run-workflow.ts). Run the first command,
then use **Validate and deploy** in the Modeler and run the remaining commands.

```sh
node run-workflow.ts parallel-review prepare
node run-workflow.ts parallel-review approve
node run-workflow.ts parallel-review revise
```

The runner assumes the standard demo accounts and creates four additional
local demo accounts. Set `GETRIEBE_DEMO_PORT` when the server uses another port.
The approval run uses `["budget", "einkauf"]`; the revision run includes
`"compliance"`. In the Worklist each eligible account sees its review kind
and can claim the item. The outer gateway waits for every reviewer and the
evaluation task. A false vote opens **Revise order**. Completing it with a
revised amount starts a new round under the same process instance ID, with
fresh task and Sub-Process execution IDs. Only `approved` is visible in
the instance data. Individual results remain in the authorized history.

When every vote is true, **Confirm order** gets a one-minute deadline.
The runner completes **Confirm order** in both scenarios. To try the
timeout path, complete the reviews manually and leave **Confirm order**
open until **Senior sign-off** appears. Both confirmation paths can
release the order. The deadline attaches to **Confirm order** and the
review activity uses full synchronization. See the
[BPMN profile](/catalogues/bpmn-features/#bpmn-013--parallel-multi-instance-user-task)
and the [WCP-14 simulation](/concepts/patterns/#multiple-instances-with-a-priori-run-time-knowledge-wcp-14).

## Add a User Task deadline

Select a User Task and choose **Add deadline**. Set its **Duration** and
connect the Boundary Timer's outgoing Sequence Flow to the timeout path.
Use a User Task for the escalation when another person needs to take over.
If the paths converge, merge the regular and timeout alternatives with an
exclusive gateway before a shared continuation. Inside a synchronized
parallel branch, both alternatives must reach that branch's join.

A timer can attach to a User Task that repeats through the process graph.
The combination with Standard Loop Characteristics on the same task is
outside the supported profile. Validate against the server that will run
the model. It must advertise `boundary-timer`. See the [BPMN profile](/catalogues/bpmn-features/#bpmn-012--interrupting-boundary-timer)
and the [order deadline tutorial](/tutorials/model-a-process/deadline/).

## Bind a Service Task

Set a **Handler key** and declare matching input and output names and
types. The server composition registers that key with
`defineServiceHandler` or `defineEffectServiceHandler`. Deployment checks
the binding. When the task activates, the handler receives frozen inputs
and a context with the attempt ID. The server accepts the result only for
the current attempt and applies valid output mappings to the process data.
For an example, see [the automatic amount check](/tutorials/model-a-process/service/).
