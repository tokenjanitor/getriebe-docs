import { patternRules } from './rules.ts';

export function mountPattern(host: HTMLElement) {
  const kind = host.dataset.pattern;
  const rules = kind && Object.hasOwn(patternRules, kind)
    ? patternRules[kind as keyof typeof patternRules]
    : undefined;
  const status = host.querySelector<HTMLElement>('[data-status]');
  const actions = host.querySelector<HTMLElement>('[data-actions]');
  const reset = host.querySelector<HTMLButtonElement>('[data-reset]');
  if (!rules || !status || !actions || !reset) throw new Error('Incomplete pattern simulation');
  const states = rules;
  const statusOutput = status;
  const actionBar = actions;
  const resetButton = reset;
  const tokens = host.querySelectorAll<SVGElement>('[data-token]');
  const nodes = host.querySelectorAll<SVGElement>('[data-node]');
  const paths = host.querySelectorAll<SVGElement>('[data-edge]');

  function render(key: string) {
    const state = states[key];
    if (!state) throw new Error('Unknown pattern state: ' + key);
    statusOutput.textContent = state.text;
    for (const token of tokens) token.toggleAttribute('data-visible', state.tokens.includes(token.dataset.token ?? ''));
    for (const node of nodes) {
      node.toggleAttribute('data-active', state.tokens.includes(node.dataset.node ?? ''));
      node.toggleAttribute('data-withdrawn', state.withdrawn?.includes(node.dataset.node ?? '') ?? false);
    }
    for (const path of paths) path.toggleAttribute('data-active', path.dataset.edge === state.path);
    actionBar.replaceChildren(...state.actions.map(({ label, next }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => render(next));
      return button;
    }));
    resetButton.hidden = key === 'ready';
    (actionBar.querySelector('button') ?? resetButton).focus();
  }
  resetButton.addEventListener('click', () => render('ready'));
  render('ready');
}
