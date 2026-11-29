export function siteBase(value = ''): string {
  const base = value.replace(/\/$/, '');
  if (base && (!/^(\/[\w.~\-]+)+$/.test(base) || /(^|\/)\.{1,2}(\/|$)/.test(base))) {
    throw new Error('DOCS_BASE must be an absolute path prefix.');
  }
  return base;
}

export function withSiteBase(path: string, base: string): string {
  return base.replace(/\/$/, '') + path;
}
