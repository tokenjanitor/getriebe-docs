import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';

const sourceRoot = fileURLToPath(new URL('../../', import.meta.url));
const canonicalPath = /^(specification|catalogues)\/.*\.md$/;
const localSourceLink = /^(?![a-z][a-z\d+.-]*:|\/\/)([^?#]+\.(?:md|json))([?#].*)?$/i;
type MarkdownFile = { path?: string };

export function remarkSpecifications() {
  return (tree: Root, file: MarkdownFile) => {
    const sourcePath = file.path;
    if (!sourcePath) return;
    const source = relative(sourceRoot, sourcePath).split(sep).join('/');
    if (!canonicalPath.test(source)) return;

    // Starlight prints the source heading as the page title.
    const first = tree.children[0];
    if (first?.type === 'heading' && first.depth === 1) tree.children.shift();

    visit(tree, ['link', 'definition'] as const, (node) => {
      const link = localSourceLink.exec(node.url);
      if (!link?.[1]) return;
      const target = relative(sourceRoot, resolve(dirname(sourcePath), link[1])).split(sep).join('/');
      if (canonicalPath.test(target)) {
        node.url = '/' + target.slice(0, -3) + '/' + (link[2] ?? '');
      } else if (target === 'specification/http-session.openapi.json') {
        node.url = '/' + target + (link[2] ?? '');
      }
    });
  };
}
