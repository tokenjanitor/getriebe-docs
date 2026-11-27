# HTTP task assignment binding

This binding supplements the [MVP resource contract](mvp.md#resources-and-audit)
and [BPMN profile](../catalogues/bpmn-features.md#bpmn-008--resource-and-potential-owner).
Browser sessions use the [session binding](http-session.md).

An open task can require a role, a directly assigned account, or both. Task
representations include `role` only when a role is modeled, and include
`assignee` for a directly assigned account. A personal task has no `claim` or
`release` action. For a personal task that also requires a role, completion
requires the assigned account and its current role. Deactivation or removal
of that role prevents completion but does not change the personal assignment.

When an attempted process start reaches a personal task whose recipient is
missing, empty or unknown, the server responds with the problem type
`invalid-task-recipient` and HTTP 422. It does not create an instance. When
completion of an existing user task would reach such an assignment, the server
responds with the same problem type after persisting a problem on the existing
instance. The task completion and its resulting process changes are not
accepted. Repeated failures of that same task update the same open problem;
successful completion of that task clears its problem. Other open problems
are not cleared by it. The instance detail's `issues` includes the affected
task and BPMN element, along with the most recent occurrence time.

If the error follows a service task, its external handler may already have had
an effect. The service attempt remains `unknown` and an instance problem
identifies the affected transition. The server does not automatically rerun
the handler. An explicit administrative service retry follows the existing
service-task contract and may execute the handler again.

Only the account identifier is used to resolve the target. It is not evidence
of the caller's identity or authority. Protected requests obtain their actor
from the server session and enforce authorization on the server.
