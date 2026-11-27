---
title: Glossary
description: Terms used in the Getriebe documentation and API contracts.
---

## Assignment

The association between a User Task and the person authorized to carry it
out. A role offer becomes assigned when an eligible person claims it. A
personal assignment resolves a person directly from modelled process data.

## Attempt

A particular try to perform an activated task. An attempt can record its own
frozen inputs, result, and history. A newer attempt has a different ID.

## Deployment and version

Deployment validates and stores BPMN XML, producing a runnable model
version. Instances remain tied to the version selected at start.

## Instance

One execution of a workflow model, with its own state, data and history.

## Marking

The current placement of tokens in a Petri net. A transition uses the
marking to determine whether it can fire and how firing changes the state.

## Occurrence

One activation of an activity in an embedded workflow instance. An
occurrence ID distinguishes successive activations of the same node.

## Service Task

A BPMN activity delegated to a registered software handler. Getriebe
accepts a valid result for the current attempt according to the service
work contract.

## Soundness

A family of workflow-net properties about completion and reachable
behaviour. Read a verification result together with the specific property,
abstraction and bounds it names.

## User Task

A BPMN activity that waits for an authorized person's result.
