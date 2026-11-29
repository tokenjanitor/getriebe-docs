# Getriebe Workflow Pattern Catalogue

> Draft. This catalogue is being developed as part of the experimental Getriebe study. Entries do not by themselves claim that any implementation supports a pattern.

This document collects workflow patterns that are useful for discussing, specifying and comparing Getriebe implementations. It is inspired by the [Workflow Patterns Initiative](https://www.workflowpatterns.com/), the publications it references, and Nick Russell, Wil M. P. van der Aalst and Arthur H. M. ter Hofstede, *Workflow Patterns: The Definitive Guide*, MIT Press, 2016.

The catalogue is a curated Getriebe reference, not a complete reproduction of any one source. It may omit patterns that are not useful for the project, split or combine concepts where explicitly explained, and add project-specific patterns. When an entry corresponds to an external pattern, its source and catalogue version should be recorded; names and numbering vary between publications. An external pattern number is a source reference, not automatically a Getriebe identifier.

## Initial control-flow concepts

Control-flow pattern numbers refer to Russell, ter Hofstede, van der Aalst
and Mulyar, [Workflow control-flow patterns: a revised view](https://research.tue.nl/p/en/research-outputs/workflow-control-flow-patterns-a-revised-view),
BPM Center Report BPM-06-22, 2006.

### PAT-001 — Sequence

One activity follows another in a process execution.

Source pattern WCP-1. See [BPMN-003](bpmn-features.md#bpmn-003--sequence-flow).

### PAT-002 — Parallel split

A control flow branches into multiple flows that may progress independently.

Source pattern WCP-2. See [BPMN-005](bpmn-features.md#bpmn-005--parallel-gateway).

### PAT-003 — Synchronization

A join coordinates multiple incoming flows before continuing, according to the specified join semantics.

Source pattern WCP-3. The profile waits for all inputs of the structured
parallel region and consumes one token per input. See
[BPMN-005](bpmn-features.md#bpmn-005--parallel-gateway).

### PAT-004 — Exclusive choice

A decision selects one of multiple alternative flows according to its selection semantics.

Source pattern WCP-4. The profile uses ordered conditions and an optional
default. See [BPMN-004](bpmn-features.md#bpmn-004--exclusive-gateway).

### PAT-005 — Simple merge

An incoming alternative continues through a merge without waiting for other alternatives.

Source pattern WCP-5. See [BPMN-004](bpmn-features.md#bpmn-004--exclusive-gateway).

### PAT-006 — Structured loop

A body repeats under a condition tested before or after an iteration. Source
pattern WCP-21. Getriebe distinguishes a loop on one activity from a structured
cycle in the process graph. See
[BPMN-009](bpmn-features.md#bpmn-009--standard-loop-characteristics) and
[WF-005](../specification/mvp.md#wf-005--iteration).

## Data and resource patterns

Resource pattern IDs refer to Russell, ter Hofstede, Edmond and van der
Aalst, [Workflow resource patterns](https://www.vdaalst.com/publications/p250.pdf),
§3. Pattern correspondence is scoped to the behavior described here.

### PAT-007 — Role-based allocation

A role determines which resources can take a task. Source pattern R-RBA.
For a role-constrained User Task the profile uses one modeled role, resolved on deployment.
See [BPMN-008](bpmn-features.md#bpmn-008--resource-and-potential-owner).

### PAT-008 — Shared offer

The worklist can present a pending task to more than one eligible user.
Source pattern R-DBOM. The profile presents the task to members of its
required role. See [RES-001](../specification/mvp.md#res-001--assignment-and-eligibility).

### PAT-009 — Resource-initiated allocation

An eligible user claims offered work. Source pattern R-RIA. Concurrent
claims have at most one winner in the profile. See
[RES-001](../specification/mvp.md#res-001--assignment-and-eligibility).

### PAT-010 — Version-checked task data

Getriebe-specific entry. A task attempt works from frozen inputs and cannot
commit its result if a relevant data set has changed. A new attempt can
obtain current inputs where the task contract allows it. See
[DATA-004](../specification/mvp.md#data-004--attempt-isolation).


## Cancellation

### PAT-011 — Cancel Activity at a deadline

In the 2006 catalogue, WCP-19 describes withdrawing an activity that is
enabled or already active. Getriebe's fixed-duration interrupting Boundary
Timer is one application of that pattern. It withdraws the current User Task
when the timer wins and follows the event's outgoing path. The order example
uses a separate Senior Review task on that path. The support claim covers
this timer profile on a User Task.
[Russell et al., 2006, §3.3.6](https://pure.tue.nl/ws/portalfiles/portal/2456784/710796038377571.pdf).

See [BPMN-012](bpmn-features.md#bpmn-012--interrupting-boundary-timer) and
[WF-009](../specification/mvp.md#wf-009--interrupting-user-task-deadline).

### PAT-014 — Cancel Region for an embedded scope

WCP-25 describes withdrawing a group of activities while its process
continues. Getriebe's example uses the work inside **Await order
confirmation** as the region. At the scope deadline, the engine withdraws
the confirmation and any remaining reminder work, then opens **Senior
sign-off** in the parent process. See the [original pattern catalogue, WCP-25](https://pure.tue.nl/ws/portalfiles/portal/2456784/710796038377571.pdf)
and [Getriebe's scope withdrawal contract](../specification/mvp.md#wf-014--intermediate-waits-and-sub-process-withdrawal).

## Multiple instances

### PAT-012 — Multiple Instances with a priori Run-Time Knowledge

WCP-14 in the 2006 catalogue describes independent activity instances
whose number is known when the activity begins and which synchronize
before the next step. Getriebe's parallel User Task takes a fixed list at
activation and waits for every member. The order example derives the count
from its list of review kinds, while its roles and Boolean votes belong
to the Getriebe profile.
[Russell et al., 2006, §3.3.4](https://pure.tue.nl/ws/portalfiles/portal/2456784/710796038377571.pdf).

See [BPMN-013](bpmn-features.md#bpmn-013--parallel-multi-instance-user-task),
[WF-010](../specification/mvp.md#wf-010--parallel-multi-instance-user-task),
and the [example evidence](../specification/evidence.md#parallel-review-evidence).

## Termination

### PAT-013 — Implicit Termination

WCP-11 describes termination when no further work remains. In Getriebe's
embedded Sub-Process example, each parallel path consumes its own token at
an explicit None End Event. The encompassing activity completes once all
internal paths have finished. This correspondence covers ordinary
completion of an embedded Sub-Process. [Russell et al., 2006, WCP-11](https://pure.tue.nl/ws/portalfiles/portal/2456784/710796038377571.pdf).

See [WF-011](../specification/mvp.md#wf-011--embedded-sub-process) and the
[step-by-step example](/concepts/patterns/#implicit-termination-wcp-11).

## Relationship to specifications and evidence

A catalogue entry identifies a concept. The
[MVP specification](../specification/mvp.md) defines the observable contract.
The [capability profile](../specification/capabilities.md) records actual
implementation claims and the
[evidence index](../specification/evidence.md) records reproducible results.
