export const verificationChecks = [
  { directory: '.', script: 'check', label: 'Workspace checks', evidence: 'current-typescript-server' },
  { directory: '.', script: 'test:postgres', label: 'Tests with PostgreSQL', evidence: 'unknown-commit-outcome-evidence' },
  { directory: 'packages/petri', package: '@getriebe/petri', script: 'verify:firing', label: 'Quint firing and replay', evidence: 'net-001-evidence' },
  { directory: 'packages/petri', package: '@getriebe/petri', script: 'verify:lemma', label: 'LemmaScript code check', evidence: 'net-001-evidence' },
  { directory: 'packages/petri', package: '@getriebe/petri', script: 'verify:veil', label: 'Veil firing model and traces', evidence: 'net-001-evidence' },
  { directory: 'apps/server', package: '@getriebe/server', script: 'verify:dispatch', label: 'Quint and Lean dispatch proof', evidence: 'service-dispatch-evidence' },
  { directory: 'apps/server', package: '@getriebe/server', script: 'verify:message-timer', label: 'Quint message and timer schedules', evidence: 'message-and-timer-recovery-evidence' },
  { directory: 'apps/server', package: '@getriebe/server', script: 'verify:message-timer:tlc', label: 'TLC message and timer exploration', evidence: 'message-and-timer-recovery-evidence' },
  { directory: 'apps/server', package: '@getriebe/server', script: 'verify:deadline', label: 'Quint deadline race and recovery', evidence: 'server-deadline-evidence' },
  { directory: 'apps/server', package: '@getriebe/server', script: 'verify:parallel-review', label: 'Quint parallel review rounds', evidence: 'parallel-review-evidence' },
  { directory: 'apps/server', package: '@getriebe/server', script: 'verify:embedded-subprocess', label: 'Quint Sub-Process completion and recovery', evidence: 'embedded-sub-process-evidence' },
  { directory: 'apps/server', package: '@getriebe/server', script: 'verify:confirmation-deadline', label: 'Quint confirmation deadline and withdrawal', evidence: 'confirmation-scope-evidence' },
] as const;
