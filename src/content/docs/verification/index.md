---
title: Verification
description: Find the properties Getriebe checks, the evidence supporting them, and the limits of each result.
sidebar:
  order: 1
---

Getriebe uses several kinds of evidence. Start with the property you need
and the artifact it applies to. The
[specification](/specification/) defines observable contracts. The
[evidence index](/specification/evidence/) records specific results,
configurations, versions, assumptions, and open questions.

[Work through the verification examples](/verification/examples/) to see a
BPMN deployment finding, a protocol counterexample, a proof about a model,
a TypeScript source check, and tests against the running implementation.
The [purchase order walkthrough](/guides/integration/purchase-orders/)
connects two of these questions. The process model has a reply path and a
timeout path. The running server must persist which path won and record a
late reply without taking the other path.

## What model validation tells you

The deployment report separates structure and behaviour. Structure checks
for supported elements and arrangements, such as the matching gateway
pairs in the [blocked join example](/concepts/patterns/#blocked-join).
Behaviour checks explore a control-flow model and report outcomes per
property.

- **Established.** The analysis established the named property within
  its abstraction and stated assumptions.
- **Concrete counterexample.** The analysis found a trace that demonstrates a
  required property's violation. Inspect the trace and the element or
  marking where progress fails. A demonstrated required violation blocks
  deployment.
- **Undecided or unchecked.** The checker did not establish the property
  or demonstrate a concrete violation. Bounds, an omitted check, or a
  potentially spurious abstract trace can leave an open question. The
  default profile reports these cases as warnings.

The TypeScript checker tracks token counts on sequence flows and assumes
activities can complete. It distinguishes literal branch rules from
data-dependent choices. Default budgets are 1,000 states, 10,000 attempts and
64 live tokens per marking. Only a closed exploration under the model's
assumptions supports a positive claim about that explored abstraction.
See the [model-checking contract](/specification/mvp/#model-checking)
and its [evidence record](/specification/evidence/#check-001-and-check-002-evidence).

## Read an evidence claim

| Kind | Example | Scope |
| --- | --- | --- |
| Model analysis | The Lean dispatch proof checks whether only the current attempt can advance the model. | One Service Task, up to two attempts and one orderly restart. Acceptance and progress form a single model step. |
| Implementation check | LemmaScript and Dafny check three helpers used by TypeScript Petri firing. | The bounded counter, the allocated ID sequence and the token ID set update at one place, under the stated inputs and the verifier's translation. |
| Model-to-implementation check | The firing driver replays sampled Quint traces against the TypeScript Petri library. | Three fixed nets and the replayed attempts. |
| Test | The real HTTP suite checks session flows, workflow progress, and persistence on selected SQLite and PostgreSQL cases. | The exercised configurations and observations at the pinned revision. |

The [Petri firing evidence](/specification/evidence/#net-001-evidence) also
records finite Veil exploration, checked model invariants, and two projected
TypeScript traces. The [service dispatch evidence](/specification/evidence/#service-dispatch-evidence)
pairs the proof with a separate late-result HTTP test. The
[unknown commit evidence](/specification/evidence/#unknown-commit-outcome-evidence)
covers controlled PostgreSQL interruption cases at specific points around
commit.

Time bounds, worker behaviour, external side effects, and crash recovery
need their own evidence whenever they matter. A model result about
[workflow soundness](/concepts/petri-nets/#workflow-nets-and-soundness)
concerns the named model and property.

[Run the available checks locally](/verification/run-locally/).
