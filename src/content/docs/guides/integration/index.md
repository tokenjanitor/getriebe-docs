---
title: Integrate Getriebe
description: Choose the embedded TypeScript engine or a server that exposes the HTTP API.
sidebar:
  order: 1
---

Choose the boundary that matches the responsibility you want your application
to own.

| Option | What Getriebe supplies | What your application supplies |
| --- | --- | --- |
| [Embed the TypeScript engine](/guides/integration/engine/) | Model validation and workflow state transitions | Storage, identity, task execution, integration with external systems |
| [Call the server API](/guides/integration/server/) | BPMN deployment, durable process state, sessions, roles, worklist and service dispatch | A client that calls the API and presents the workflow to users |

For React hosts, the [embedded worklist contract](/specification/react-worklist/)
defines the part of the user interface the component supplies. Your host owns
login and the current session. The
[HTTP worklist representation](/specification/http-task-assignment/#worklist-http-representation)
also supports a worklist you build yourself.

Use [Connectors](/guides/integration/connectors/) to call an external HTTP
service from a native BPMN Service Task.

The [purchase order walkthrough](/guides/integration/purchase-orders/)
exercises ERP intake, typed dispatch and the message-or-timer result.
