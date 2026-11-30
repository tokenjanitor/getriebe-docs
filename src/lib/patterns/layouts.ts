export type DiagramNode = {
  id: string;
  shape: 'start' | 'end' | 'terminate' | 'task' | 'exclusive' | 'parallel' | 'service' | 'timer';
  label: string;
  x: number;
  y: number;
  labelAt?: Spot;
  nonInterrupting?: boolean;
};

export type Spot = readonly [x: number, y: number];
export type Diagram = {
  title: string;
  description: string;
  height: number;
  width?: number;
  scope?: { x: number; y: number; width: number; height: number; label: string };
  nodes: readonly DiagramNode[];
  edges: readonly (string | { id: string; path: string })[];
  labels?: readonly { x: number; y: number; text: string }[];
  tokens: Record<string, Spot>;
};

export const sharedSplit: Diagram = {
  title: 'Parallel split and join',
  description: 'Start enters a parallel split. Check references and File document lead to a parallel join and then the end.',
  height: 194,
  nodes: [
    { id: 'start', shape: 'start', label: 'Start', x: 38, y: 94 },
    { id: 'split', shape: 'parallel', label: 'Split', x: 118, y: 94, labelAt: [-27, 31] },
    { id: 'upper', shape: 'task', label: 'Check references', x: 250, y: 49 },
    { id: 'lower', shape: 'task', label: 'File document', x: 250, y: 139 },
    { id: 'join', shape: 'parallel', label: 'Join', x: 385, y: 94, labelAt: [27, 31] },
    { id: 'end', shape: 'end', label: 'End', x: 465, y: 94 },
  ],
  edges: [
    'M54 94H99', 'M118 74V49H185', 'M118 114V139H185',
    'M315 49H385V74', 'M315 139H385V114', 'M405 94H448',
  ],
  tokens: {
    start: [38, 94],
    upper: [295, 32],
    lower: [295, 122],
    'join-upper': [365, 49],
    'join-lower': [365, 139],
    end: [465, 94],
  },
};

function branchDiagram(kind: 'choice' | 'blocked'): Diagram {
  return {
    ...sharedSplit,
    title: kind === 'choice' ? 'Exclusive split and simple merge' : 'Blocked parallel join after an exclusive split',
    description: kind === 'choice'
      ? 'The exclusive split selects Review full document or Review summary. The exclusive merge forwards whichever token arrives.'
      : 'The exclusive split selects one review. The parallel join requires arrivals from both reviews, so the selected branch cannot reach the end.',
    nodes: sharedSplit.nodes.map((node) => {
      switch (node.id) {
        case 'split': return { ...node, shape: 'exclusive', label: 'Choice' };
        case 'upper': return { ...node, label: 'Review full document' };
        case 'lower': return { ...node, label: 'Review summary' };
        case 'join': return kind === 'choice' ? { ...node, shape: 'exclusive', label: 'Merge' } : node;
        default: return node;
      }
    }),
    tokens: { ...sharedSplit.tokens, split: [118, 80] },
  };
}

export const diagrams = {
  sequence: {
    title: 'Sequence',
    description: 'A start event leads to Review, then Approve, and finally the end event.',
    height: 126,
    nodes: [
      { id: 'start', shape: 'start', label: 'Start', x: 38, y: 55 },
      { id: 'review', shape: 'task', label: 'Review', x: 165, y: 55 },
      { id: 'approve', shape: 'task', label: 'Approve', x: 340, y: 55 },
      { id: 'end', shape: 'end', label: 'End', x: 465, y: 55 },
    ],
    edges: ['M54 55H99', 'M229 55H274', 'M404 55H448'],
    tokens: { start: [38, 55], review: [205, 38], approve: [380, 38], end: [465, 55] },
  },
  choice: branchDiagram('choice'),
  parallel: sharedSplit,
  loop: {
    title: 'Structured loop',
    description: 'Start and the loopback join at the merge before Review. The exclusive decision after Review either loops back or exits.',
    height: 180,
    nodes: [
      { id: 'start', shape: 'start', label: 'Start', x: 38, y: 115 },
      { id: 'merge', shape: 'exclusive', label: 'Entry', x: 118, y: 115 },
      { id: 'review', shape: 'task', label: 'Review', x: 250, y: 115 },
      { id: 'split', shape: 'exclusive', label: 'Decision', x: 385, y: 115 },
      { id: 'end', shape: 'end', label: 'End', x: 465, y: 115 },
    ],
    edges: ['M54 115H97', 'M138 115H185', 'M315 115H364', 'M405 115H448', 'M385 94V40H118V94'],
    labels: [{ x: 250, y: 31, text: 'Repeat' }, { x: 425, y: 102, text: 'Exit' }],
    tokens: { start: [38, 115], review: [295, 98], split: [385, 101], end: [465, 115] },
  },
  blocked: branchDiagram('blocked'),
  embedded: {
    title: 'Implicit termination of an embedded Sub-Process',
    description: 'Budget and purchasing run in parallel inside Review round. Each branch ends at its own End Event. Review result becomes active once both branches finish.',
    width: 700,
    height: 222,
    scope: { x: 86, y: 31, width: 396, height: 177, label: 'Review round' },
    nodes: [
      { id: 'start', shape: 'start', label: 'Start', x: 36, y: 122 },
      { id: 'round-start', shape: 'start', label: '', x: 117, y: 122 },
      { id: 'split', shape: 'parallel', label: '', x: 181, y: 122 },
      { id: 'budget', shape: 'task', label: 'Check budget', x: 300, y: 84 },
      { id: 'purchasing', shape: 'task', label: 'Check purchasing', x: 300, y: 166 },
      { id: 'budget-end', shape: 'end', label: '', x: 434, y: 84 },
      { id: 'purchasing-end', shape: 'end', label: '', x: 434, y: 166 },
      { id: 'result', shape: 'task', label: 'Review result', x: 571, y: 122 },
      { id: 'end', shape: 'end', label: 'End', x: 673, y: 122 },
    ],
    edges: [
      'M52 122H86', 'M133 122H161', 'M181 102V84H236', 'M181 142V166H236',
      'M364 84H418', 'M364 166H418', { id: 'continue', path: 'M482 122H507' }, 'M635 122H657',
    ],
    tokens: { start: [36, 122], budget: [350, 69], purchasing: [350, 151], result: [621, 107], end: [673, 122] },
  },
  deadline: {
    title: 'Interrupting deadline on an order review',
    description: 'A timer is attached to Review order. Completion follows the upper path. If the timer fires first, it withdraws Review order and activates Senior review on the lower path.',
    height: 196,
    nodes: [
      { id: 'start', shape: 'start', label: 'Start', x: 38, y: 62 },
      { id: 'review', shape: 'task', label: 'Review order', x: 165, y: 62 },
      { id: 'timer', shape: 'timer', label: 'Deadline', x: 196, y: 84, labelAt: [46, 5] },
      { id: 'end', shape: 'end', label: 'Completed', x: 425, y: 62 },
      { id: 'senior', shape: 'task', label: 'Senior review', x: 354, y: 151 },
    ],
    edges: [
      'M54 62H100',
      { id: 'completed', path: 'M229 62H408' },
      { id: 'timeout', path: 'M196 99V151H289' },
    ],
    labels: [
      { x: 325, y: 48, text: 'On completion' },
      { x: 243, y: 139, text: 'On timeout' },
    ],
    tokens: { review: [212, 47], end: [425, 62], senior: [402, 134] },
  },
  cancelRegion: {
    title: 'Cancel Region in the order confirmation Sub-Process',
    description: 'A non-interrupting timer on Confirm order opens the reminder path while the task stays open. Regular confirmation terminates work inside the scope. The attached deadline withdraws the scope and opens Senior sign-off outside it.',
    width: 900,
    height: 310,
    scope: { x: 80, y: 24, width: 600, height: 226, label: 'Await order confirmation' },
    nodes: [
      { id: 'start', shape: 'start', label: 'Start', x: 38, y: 140 },
      { id: 'scope-start', shape: 'start', label: '', x: 113, y: 140 },
      { id: 'confirm', shape: 'task', label: 'Confirm order', x: 321, y: 92 },
      { id: 'terminate', shape: 'terminate', label: 'Terminate', x: 636, y: 92 },
      { id: 'reminder', shape: 'timer', label: '30 s reminder', x: 321, y: 114, labelAt: [-65, 29], nonInterrupting: true },
      { id: 'send', shape: 'service', label: 'Send reminder', x: 453, y: 188 },
      { id: 'reminder-end', shape: 'end', label: '', x: 636, y: 188 },
      { id: 'deadline', shape: 'timer', label: '1 min deadline', x: 606, y: 250, labelAt: [-70, 21] },
      { id: 'senior', shape: 'task', label: 'Senior sign-off', x: 760, y: 280 },
      { id: 'end', shape: 'end', label: 'Order approved', x: 822, y: 140 },
    ],
    edges: [
      'M54 140H80', 'M129 140H208V92H257',
      'M385 92H620', 'M321 129V188H389', 'M517 188H620',
      { id: 'regular', path: 'M680 140H806' },
      { id: 'escalate', path: 'M606 265V280H696' },
      { id: 'approvedBySenior', path: 'M824 280H853V156H822' },
    ],
    tokens: {
      start: [38, 140], confirm: [371, 77], reminder: [303, 132], send: [502, 173],
      deadline: [606, 233], senior: [808, 265], end: [822, 140],
    },
  },
  service: {
    title: 'Typed data and a Service Task',
    description: 'The Check amount Service Task passes the decimal amount to a handler and maps its Boolean result back to process data.',
    height: 126,
    nodes: [
      { id: 'input', shape: 'task', label: 'amount “125.50”', x: 81, y: 55 },
      { id: 'service', shape: 'service', label: 'Check amount', x: 255, y: 55 },
      { id: 'output', shape: 'task', label: 'eligible true', x: 429, y: 55 },
    ],
    edges: ['M145 55H189', 'M319 55H363'],
    tokens: {},
  },
} as const satisfies Record<string, Diagram>;

export type DiagramName = keyof typeof diagrams;
export type PatternName = Exclude<DiagramName, 'service'>;
