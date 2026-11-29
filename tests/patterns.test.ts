import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diagrams } from '../src/lib/patterns/layouts.ts';
import { patternRules } from '../src/lib/patterns/rules.ts';
import { recordVote, reviewResult, startReview } from '../src/lib/patterns/review.ts';

type Pattern = keyof typeof patternRules;

function moves(pattern: Pattern, labels: string[]) {
  const rules = patternRules[pattern];
  let state = rules.ready;
  return labels.map((label) => {
    const action = state.actions.find((candidate) => candidate.label === label);
    assert.ok(action, label + ' should be available');
    state = rules[action.next];
    assert.ok(state);
    return state.tokens;
  });
}

test('each state refers to its own diagram and has defined successors', () => {
  for (const key of Object.keys(patternRules) as Pattern[]) {
    for (const state of Object.values(patternRules[key])) {
      for (const token of state.tokens) assert.ok(Object.hasOwn(diagrams[key].tokens, token));
      for (const action of state.actions) assert.ok(Object.hasOwn(patternRules[key], action.next));
      if (state.path) assert.ok(diagrams[key].edges.some(edge => typeof edge !== 'string' && edge.id === state.path));
      for (const id of state.withdrawn ?? []) assert.ok(diagrams[key].nodes.some(node => node.id === id));
    }
  }
});

test('sequence and repeated loop visit activities in order', () => {
  assert.deepEqual(moves('sequence', ['Start process', 'Complete Review', 'Complete Approve']), [
    ['review'], ['approve'], ['end'],
  ]);
  assert.deepEqual(moves('loop', [
    'Start process', 'Complete Review', 'Repeat review', 'Complete Review', 'Repeat review', 'Complete Review', 'Exit loop',
  ]), [['review'], ['split'], ['review'], ['split'], ['review'], ['split'], ['end']]);
});

test('exclusive and blocked joins behave differently for both choices', () => {
  for (const [branch, task, arrival] of [
    ['full', 'upper', 'join-upper'],
    ['summary', 'lower', 'join-lower'],
  ]) {
    const label = ['Start process', 'Choose ' + branch + ' review', 'Complete ' + branch + ' review'];
    assert.deepEqual(moves('choice', label), [['split'], [task], ['end']]);
    assert.deepEqual(moves('blocked', label), [['split'], [task], [arrival]]);
  }
  assert.deepEqual(patternRules.blocked.blockedFull.actions, []);
  assert.deepEqual(patternRules.blocked.blockedSummary.actions, []);
});

test('parallel join waits after either first completion', () => {
  assert.deepEqual(moves('parallel', ['Start process', 'Complete Check references', 'Complete File document']), [
    ['upper', 'lower'], ['join-upper', 'lower'], ['end'],
  ]);
  assert.deepEqual(moves('parallel', ['Start process', 'Complete File document', 'Complete Check references']), [
    ['upper', 'lower'], ['upper', 'join-lower'], ['end'],
  ]);
});

test('deadline has exactly one winner and marks the withdrawn activity only on timeout', () => {
  assert.deepEqual(moves('deadline', ['Complete review']), [['end']]);
  assert.deepEqual(moves('deadline', ['Fire timer']), [['senior']]);
  assert.equal(patternRules.deadline.completed.withdrawn, undefined);
  assert.equal(patternRules.deadline.completed.path, 'completed');
  assert.deepEqual(patternRules.deadline.timedOut.withdrawn, ['review']);
  assert.equal(patternRules.deadline.timedOut.path, 'timeout');
  assert.deepEqual(patternRules.deadline.completed.actions, []);
  assert.deepEqual(patternRules.deadline.timedOut.actions, []);
});

test('parallel review waits for every member and publishes the original order', () => {
  let two = startReview(2);
  two = recordVote(two, 'einkauf', true);
  assert.equal(reviewResult(two), undefined);
  assert.equal(recordVote(two, 'einkauf', false), two);
  two = recordVote(two, 'budget', true);
  assert.deepEqual(reviewResult(two), { votes: [true, true], route: 'Confirm order' });

  let three = startReview(3);
  three = recordVote(three, 'compliance', true);
  three = recordVote(three, 'budget', true);
  assert.equal(reviewResult(three), undefined);
  three = recordVote(three, 'einkauf', false);
  assert.deepEqual(reviewResult(three), { votes: [true, false, true], route: 'Revise order' });
  assert.equal(reviewResult(startReview(3)), undefined);
});

test('implicit termination consumes each path and activates the enclosing task once', () => {
  const budget = 'Complete Check budget';
  const purchasing = 'Complete Check purchasing';
  for (const [first, second, remaining] of [[budget, purchasing, 'purchasing'], [purchasing, budget, 'budget']]) {
    assert.deepEqual(moves('embedded', ['Start process', first!, second!, 'Complete Review result']), [
      ['budget', 'purchasing'], [remaining], ['result'], ['end'],
    ]);
  }
  assert.equal(patternRules.embedded.result.actions.length, 1);
  assert.deepEqual(patternRules.embedded.done.actions, []);
});

test('Cancel Region withdraws the waiting or running reminder and opens one outer task', () => {
  assert.deepEqual(moves('cancelRegion', ['Start process', 'Process both overdue timers', 'Complete Senior sign-off']), [
    ['confirm', 'reminder', 'deadline'], ['senior'], ['end'],
  ]);
  assert.deepEqual(moves('cancelRegion', ['Start process', 'Reach 30 seconds', 'Reach 1 minute']), [
    ['confirm', 'reminder', 'deadline'], ['confirm', 'send', 'deadline'], ['senior'],
  ]);
  assert.deepEqual(patternRules.cancelRegion.expiredWaiting.withdrawn, ['confirm', 'reminder']);
  assert.deepEqual(patternRules.cancelRegion.expiredSending.withdrawn, ['confirm', 'send']);
  assert.deepEqual(moves('cancelRegion', ['Start process', 'Reach 30 seconds', 'Complete reminder', 'Complete Confirm order']), [
    ['confirm', 'reminder', 'deadline'], ['confirm', 'send', 'deadline'], ['confirm', 'deadline'], ['end'],
  ]);
  assert.deepEqual(moves('cancelRegion', ['Start process', 'Complete Confirm order']), [
    ['confirm', 'reminder', 'deadline'], ['end'],
  ]);
});
