# Getriebe specifications

Getriebe is an experimental workflow-engine study. Its specifications describe
observable contracts and their scope. This repository does not promise BPMN
conformance, production suitability, or compatibility between study revisions.

- [MVP specification](specification/mvp.md) defines the currently agreed
  workflow and server contracts.
- [HTTP session binding](specification/http-session.md) defines login, session and
  CSRF handling for clients.
- [HTTP task assignment binding](specification/http-task-assignment.md) defines
  personal assignment and its observable error behavior.
- [Embedded React worklist](specification/react-worklist.md) defines the host
  boundary and observable component behavior.
- [HTTP administrative problem overview](specification/http-admin-problems.md)
  defines the open-problem list and its visibility boundaries.
- [MVP capability profile](specification/capabilities.md) relates those
  contracts to configurable capabilities and implementation status.
- [Verification and evidence](specification/evidence.md) states what has been
  checked and how to reproduce published evidence.
- [BPMN feature catalogue](catalogues/bpmn-features.md) relates the supported
  profile to BPMN 2.0.2.
- [Workflow pattern catalogue](catalogues/workflow-patterns.md) relates the
  profile to published workflow patterns and Getriebe-specific behavior.

The specifications are written so that different implementations can implement
the same observable contract. An implementation can expose a smaller profile
or a different, explicitly identified capability. Its release, configuration
and evidence determine what it actually supports.
