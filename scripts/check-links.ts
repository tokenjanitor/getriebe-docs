import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse, type DefaultTreeAdapterTypes } from 'parse5';
import { siteBase } from '../src/lib/site-paths.ts';

const root = resolve('dist');
const site = 'https://docs.example';
const base = siteBase(process.env.DOCS_BASE);
const pages = new Map<string, { anchors: Set<string>; links: string[] }>();

function inspect(node: DefaultTreeAdapterTypes.Node, anchors: Set<string>, links: string[]) {
  if ('attrs' in node) {
    for (const { name, value } of node.attrs) {
      if (name === 'id' || (node.tagName === 'a' && name === 'name')) anchors.add(value);
      if (name === 'href' && node.tagName === 'a') links.push(value);
    }
  }
  if ('childNodes' in node) {
    for (const child of node.childNodes) inspect(child, anchors, links);
  }
}

if (!existsSync(resolve(root, 'index.html'))) {
  throw new Error('Build the site before checking links.');
}

for (const file of globSync('**/*.html', { cwd: root })) {
  const anchors = new Set<string>();
  const links: string[] = [];
  inspect(parse(readFileSync(resolve(root, file), 'utf8')), anchors, links);
  pages.set(file, { anchors, links });
}

const failures = new Set<string>();
let checked = 0;
for (const [source, { links }] of pages) {
  const page = new URL(base + '/' + source.replace(/(^|\/)index\.html$/, '$1'), site);
  for (const href of links) {
    let target: URL;
    try {
      target = new URL(href, page);
    } catch {
      failures.add(source + ' links to an invalid URL ' + href);
      continue;
    }
    if (target.origin !== site) continue;
    checked++;

    try {
      const pathname = decodeURIComponent(target.pathname);
      if (base && !pathname.startsWith(base + '/')) throw new Error('target is outside the site base path');
      const path = resolve(root, '.' + pathname.slice(base.length));
      if (!path.startsWith(root + '/') && path !== root) throw new Error('path escapes the build');
      const candidate = existsSync(path) && statSync(path).isDirectory() ? resolve(path, 'index.html') : path;
      if (!existsSync(candidate) || !statSync(candidate).isFile()) throw new Error('target does not exist');

      const anchor = decodeURIComponent(target.hash.slice(1)).split(':~:text=')[0];
      const targetPage = pages.get(candidate.slice(root.length + 1));
      if (anchor && targetPage && !targetPage.anchors.has(anchor)) throw new Error('anchor does not exist');
    } catch (error) {
      failures.add(source + ' → ' + href + ' (' + (error instanceof Error ? error.message : String(error)) + ')');
    }
  }
}

if (failures.size) {
  console.error([...failures].join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Checked ${checked} internal links across ${pages.size} pages.`);
}
