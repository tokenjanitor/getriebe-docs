# Verification and evidence

A [requirement](mvp.md) describes observable behavior. An implementation
status in the [capability profile](capabilities.md) records delivery. Evidence
is maintained here per property and target. An absent or open record makes no
verified claim.

## Status and scope

| Kind | What a result covers |
| --- | --- |
| Model analysis | A named property of a stated model with its assumptions and bounds. |
| Implementation check | A named property of an identified implementation artifact and its preconditions. |
| Model-to-implementation check | Agreement on explored cases or traces under a documented correspondence. |
| Test | Observed behavior of the tested revision, configuration and cases. |
| Open | No reproducible result has been recorded for the stated target. |

An undecided result, a timeout or a search that did not find a counterexample
must be recorded with its actual limits. If text and formal specifications
disagree, record and resolve the discrepancy before treating either as
evidence for the shared requirement.

## Public record

Add each externally reproducible result next to its target in the index below
and link from the covered requirement when practical. A record specifies the
requirement and property, evidence kind, target version or source revision and
configuration, a link to the exact public artifact and named check, the
tool and version, reproduction command or guide, result, assumptions,
bounds, and known gaps. A release or source revision is sufficient to pin the
target when it identifies the code and artifact unambiguously.

## Evidence index

| Contract targets | Evidence status |
| --- | --- |
| [NET-001](mvp.md#net-001--firing) | Open for the TypeScript MVP. |
| [WF-001 to WF-008](mvp.md#workflow-control) | Open for the TypeScript MVP. |
| [DATA-001 to DATA-004](mvp.md#process-data) | Open for the TypeScript MVP. |
| [RES-001 to RES-003](mvp.md#resources-and-audit) | Open for the standard server composition. |
| [STORE-001 to STORE-003](mvp.md#persistence) | Open for SQLite and PostgreSQL integrations. |
| [API-001 to API-004](mvp.md#server) | Open for the standard server composition. |
| [CHECK-001 and CHECK-002](mvp.md#model-checking) | Open for the TypeScript MVP. |

The experimental study uses Quint, LemmaScript and Veil where they fit the
property. No one tool is required for every property. Verification also uses
model-based, integration and end-to-end tests where appropriate. The initial
index makes no statement about prior or alternative implementations.
