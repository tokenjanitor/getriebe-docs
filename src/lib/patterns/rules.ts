import type { PatternName } from './layouts.ts';

type Action = { label: string; next: string };
export type State = {
  text: string;
  tokens: readonly string[];
  actions: readonly Action[];
  path?: string;
  withdrawn?: readonly string[];
};
export type Rules = Record<string, State>;

const start = (next: string): State => ({
  text: 'Ready. One token is at the start.',
  tokens: ['start'],
  actions: [{ label: 'Start process', next }],
});

const atEnd = (text: string): State => ({ text, tokens: ['end'], actions: [] });

function choice(blocked: boolean): Rules {
  return {
    ready: start('choose'),
    choose: {
      text: 'Select which review to run. The split sends one token down that branch.',
      tokens: ['split'],
      actions: [{ label: 'Choose full review', next: 'full' }, { label: 'Choose summary review', next: 'summary' }],
    },
    full: {
      text: 'Review full document is active.',
      tokens: ['upper'],
      actions: [{ label: 'Complete full review', next: blocked ? 'blockedFull' : 'done' }],
    },
    summary: {
      text: 'Review summary is active.',
      tokens: ['lower'],
      actions: [{ label: 'Complete summary review', next: blocked ? 'blockedSummary' : 'done' }],
    },
    ...(blocked ? {
      blockedFull: { text: 'Blocked. The join needs an arrival from the summary branch.', tokens: ['join-upper'], actions: [] },
      blockedSummary: { text: 'Blocked. The join needs an arrival from the full-review branch.', tokens: ['join-lower'], actions: [] },
    } : { done: atEnd('The merge forwarded the selected token. The process reached the end.') }),
  };
}

export const patternRules: Record<PatternName, Rules> = {
  sequence: {
    ready: start('review'),
    review: { text: 'Review is active.', tokens: ['review'], actions: [{ label: 'Complete Review', next: 'approve' }] },
    approve: { text: 'Review is complete. Approve is active.', tokens: ['approve'], actions: [{ label: 'Complete Approve', next: 'done' }] },
    done: atEnd('Both tasks completed in order. One token reached the end.'),
  },
  choice: choice(false),
  parallel: {
    ready: start('both'),
    both: {
      text: 'Both tasks are active. Complete either one first.',
      tokens: ['upper', 'lower'],
      actions: [
        { label: 'Complete Check references', next: 'referencesDone' },
        { label: 'Complete File document', next: 'fileDone' },
      ],
    },
    referencesDone: {
      text: 'The join has one arrival and waits for File document.',
      tokens: ['join-upper', 'lower'],
      actions: [{ label: 'Complete File document', next: 'done' }],
    },
    fileDone: {
      text: 'The join has one arrival and waits for Check references.',
      tokens: ['upper', 'join-lower'],
      actions: [{ label: 'Complete Check references', next: 'done' }],
    },
    done: atEnd('Both arrivals joined. One token reached the end.'),
  },
  loop: {
    ready: start('review'),
    review: { text: 'Review is active for this iteration.', tokens: ['review'], actions: [{ label: 'Complete Review', next: 'decide' }] },
    decide: {
      text: 'Review completed. Choose whether to repeat or exit.',
      tokens: ['split'],
      actions: [{ label: 'Repeat review', next: 'review' }, { label: 'Exit loop', next: 'done' }],
    },
    done: atEnd('The process left the loop and reached the end.'),
  },
  blocked: choice(true),
  embedded: {
    ready: start('both'),
    both: {
      text: 'The Sub-Process has two active tasks. Complete either one first.',
      tokens: ['budget', 'purchasing'],
      actions: [
        { label: 'Complete Check budget', next: 'budgetDone' },
        { label: 'Complete Check purchasing', next: 'purchasingDone' },
      ],
    },
    budgetDone: {
      text: 'The budget path ended. The Sub-Process still waits for Check purchasing.',
      tokens: ['purchasing'],
      actions: [{ label: 'Complete Check purchasing', next: 'result' }],
    },
    purchasingDone: {
      text: 'The purchasing path ended. The Sub-Process still waits for Check budget.',
      tokens: ['budget'],
      actions: [{ label: 'Complete Check budget', next: 'result' }],
    },
    result: {
      text: 'Both paths ended. Review result is active once in the enclosing process.',
      tokens: ['result'],
      actions: [{ label: 'Complete Review result', next: 'done' }],
      path: 'continue',
    },
    done: atEnd('Review result completed. The enclosing process reached its End Event.'),
  },
  cancelRegion: {
    ready: start('waiting'),
    waiting: {
      text: 'Confirm order is open. The reminder and the scope deadline are waiting.',
      tokens: ['confirm', 'reminder', 'deadline'],
      actions: [
        { label: 'Complete Confirm order', next: 'confirmedWaiting' },
        { label: 'Reach 30 seconds', next: 'sending' },
        { label: 'Process both overdue timers', next: 'expiredWaiting' },
      ],
    },
    sending: {
      text: 'Send confirmation reminder is running. Confirm order is still open.',
      tokens: ['confirm', 'send', 'deadline'],
      actions: [
        { label: 'Complete reminder', next: 'sent' },
        { label: 'Complete Confirm order', next: 'confirmedSending' },
        { label: 'Reach 1 minute', next: 'expiredSending' },
      ],
    },
    sent: {
      text: 'The reminder path ended. Confirm order and the scope deadline are still active.',
      tokens: ['confirm', 'deadline'],
      actions: [
        { label: 'Complete Confirm order', next: 'confirmedSent' },
        { label: 'Reach 1 minute', next: 'expiredSent' },
      ],
    },
    confirmedWaiting: {
      ...atEnd('Confirmation withdraws the waiting reminder and reaches Order approved.'),
      path: 'regular', withdrawn: ['reminder', 'deadline'],
    },
    confirmedSending: {
      ...atEnd('Confirmation withdraws running reminder work and reaches Order approved.'),
      path: 'regular', withdrawn: ['send', 'deadline'],
    },
    confirmedSent: {
      ...atEnd('Confirmation completes the scope and reaches Order approved.'),
      path: 'regular', withdrawn: ['deadline'],
    },
    expiredWaiting: {
      text: 'The deadline wins. Confirm order and the reminder are withdrawn. Senior sign-off is open outside the scope.',
      tokens: ['senior'], withdrawn: ['confirm', 'reminder'], path: 'escalate',
      actions: [{ label: 'Complete Senior sign-off', next: 'seniorDone' }],
    },
    expiredSending: {
      text: 'The deadline withdraws confirmation and the running reminder. Senior sign-off can proceed immediately.',
      tokens: ['senior'], withdrawn: ['confirm', 'send'], path: 'escalate',
      actions: [{ label: 'Complete Senior sign-off', next: 'seniorDone' }],
    },
    expiredSent: {
      text: 'The deadline withdraws confirmation. Senior sign-off is open outside the scope.',
      tokens: ['senior'], withdrawn: ['confirm'], path: 'escalate',
      actions: [{ label: 'Complete Senior sign-off', next: 'seniorDone' }],
    },
    seniorDone: {
      ...atEnd('Senior sign-off completed. One token reached Order approved.'),
      path: 'approvedBySenior',
    },
  },
  deadline: {
    ready: {
      text: 'Review order is active. Choose which event happens first.',
      tokens: ['review'],
      actions: [
        { label: 'Complete review', next: 'completed' },
        { label: 'Fire timer', next: 'timedOut' },
      ],
    },
    completed: {
      ...atEnd('Review order completed. The regular path continues.'),
      path: 'completed',
    },
    timedOut: {
      text: 'Review order was withdrawn. Senior review is active.',
      tokens: ['senior'],
      actions: [],
      path: 'timeout',
      withdrawn: ['review'],
    },
  },
};
