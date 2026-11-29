import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';
import { withSiteBase } from './site-paths.ts';

const sourceRoot = fileURLToPath(new URL('../../', import.meta.url));
const canonicalPath = /^(specification|catalogues)\/.*\.md$/;
const localSourceLink = /^(?![a-z][a-z\d+.-]*:|\/\/)([^?#]+\.(?:md|json))([?#].*)?$/i;
type MarkdownFile = { path?: string };

function canonicalUrl(sourcePath: string, url: string): string {
  const link = localSourceLink.exec(url);
  if (!link?.[1]) return url;
  const target = relative(sourceRoot, resolve(dirname(sourcePath), link[1])).split(sep).join('/');
  if (canonicalPath.test(target)) return '/' + target.slice(0, -3) + '/' + (link[2] ?? '');
  if (target === 'specification/http-session.openapi.json') return '/' + target + (link[2] ?? '');
  return url;
}

export function remarkSpecifications(base: string) {
  return (tree: Root, file: MarkdownFile) => {
    const sourcePath = file.path;
    const canonical = sourcePath && canonicalPath.test(relative(sourceRoot, sourcePath).split(sep).join('/'));

    // Starlight prints the source heading as the page title.
    const first = tree.children[0];
    if (canonical && first?.type === 'heading' && first.depth === 1) tree.children.shift();

    visit(tree, ['link', 'definition', 'image'] as const, (node) => {
      const url = canonical ? canonicalUrl(sourcePath, node.url) : node.url;
      node.url = url.startsWith('/') && !url.startsWith('//') ? withSiteBase(url, base) : url;
    });
  };
}
