---
title: Roadmap
description: Implemented features, planned work, and research directions for Getriebe.
---

Checked items are implemented. *Exploring* marks possible directions. Other
unchecked items are planned.

## Runtime

### BPMN Support

- [x] None Start and End Events
- [x] User Tasks, Service Tasks, Script Tasks
- [x] Exclusive (XOR) and Parallel (AND) Gateways
- [x] Embedded Sub-Processes
- [x] Business Rule Tasks with embedded DMN decision tables
- [x] Interrupting Boundary Timer Events on User Tasks
- [x] Parallel Multi-Instance User Tasks
- [x] Standard Task Loops and structured Sequence Flow loops
- [x] Role-based and personal task assignment
- [x] Intermediate Timer Catch Events for fixed delays
- [x] Interrupting Boundary Timer Events on embedded Sub-Processes
- [x] Terminate End Events within embedded Sub-Processes
- [x] Call Activities with version-pinned references to separately deployed processes
- [x] Message Start Events with versioned message contracts
- [x] Send Tasks and correlated Intermediate Message Catch Events
- [ ] *Exploring* · Receive Tasks and Message Throw Events
- [x] One-shot non-interrupting Boundary Timer Events on User Tasks
- [x] BPMN Error End Events and interrupting Error Boundary Events on Call Activities
- [x] Service Task faults declared by BPMN Operations
- [x] Event-Based Gateways for message-or-timeout decisions
- [ ] *Exploring* · Inclusive (OR) Gateways
- [x] Sequential Multi-Instance User Tasks and fixed roles for multi-instance reviews
- [ ] *Exploring* · Multi-Instance completion conditions
- [ ] *Exploring* · Event Sub-Processes
- [ ] *Exploring* · Compensation

### Integration

- [x] Embeddable library
- [x] Standalone REST service
- [x] Typed service handlers
- [x] HTTP/REST connector for Service Tasks with named connections

### Execution & Persistence

- [x] SQLite and PostgreSQL persistence with restart recovery
- [x] Version-bound process instances and transactional task results

### Rules & Expressions

- [x] Typed process expressions
- [x] Embedded DMN decision tables with the Unique hit policy
- [x] Script Tasks with Getriebe expressions or opt-in JavaScript

## Modeler

- [x] Browser-based BPMN editing, import, and export
- [x] Editing sequential Multi-Instance User Tasks and fixed role assignments
- [x] Embedded decision table and Script Task editing
- [x] Intermediate timers, Sub-Process deadlines, and Terminate End Events
- [x] Editing non-interrupting Boundary Timer Events on User Tasks
- [x] Server-side validation, deployment, and loading of deployed model versions
- [x] Call Activity editing with server-side target selection and manual offline entry
- [x] Editing BPMN Error End Events and Error Boundary Events on Call Activities
- [x] Editing BPMN message events, Send Tasks, and Event-Based Gateways with XSD payloads
- [x] Configuring HTTP/REST Service Tasks and typed field mappings
- [x] Editing BPMN Operations and mapping HTTP responses to declared faults
- [ ] *Exploring* · Server-side model drafts and version diffs

## Admin

- [x] Process problem list and instance details in Backoffice
- [x] User and role management, task history, and administrative service retries via HTTP
- [ ] *Exploring* · Recovery actions and operator audit in Backoffice

## UI Components

- [x] Embeddable React Worklist with task claiming and release
- [x] Shared HTTP client
- [ ] *Exploring* · Embeddable BPMN view of active steps and paths taken

## Verification

- [x] Bounded BPMN model checks
- [x] Quint trace replay against the Petri-net library
- [x] Formal models and proofs for selected execution properties
- [ ] *Exploring* · Formal coverage of more BPMN constructs and recovery scenarios

## Simulation

- [x] Step-by-step token simulations for selected BPMN patterns
- [ ] *Exploring* · Workflow scenarios with sample inputs, task outcomes, and a controllable clock
- [ ] *Exploring* · Repeated process runs to estimate wait times and bottlenecks

## Scalable Operation

- [x] Containerized server and restart recovery on local Kubernetes
- [ ] Single-instance Kubernetes cloud trial
- [ ] *Exploring* · Distributed workers and throughput under load
- [ ] *Exploring* · Multiple runtime replicas and failover

## Agentic Operation

- [ ] *Exploring* · AI assistance for model drafting, revision, and validation feedback
- [ ] *Exploring* · Agents as task performers with explicit input and output contracts
- [ ] *Exploring* · Agent-assisted instance inspection, diagnosis, and recovery actions with human approval
