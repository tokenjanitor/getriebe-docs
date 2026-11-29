import type { PatternName } from './layouts.ts';

type Action = { label: string; next: string };
export type State = {
  text: string;
  tokens: readonly string[];
  actions: readonly Action[];
  path?: string;
  withdrawn?: string;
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
      withdrawn: 'review',
    },
  },
};
