export const sections = [
  { slug: 'getting-started', label: 'Getting Started' },
  { slug: 'tutorials', label: 'Tutorials' },
  { slug: 'guides', label: 'Guides' },
  { slug: 'reference', label: 'Reference' },
  { slug: 'concepts', label: 'Concepts' },
  { slug: 'verification', label: 'Verification' },
  { slug: 'specification', label: 'Specification' },
] as const;

export function sectionLabel(id: string): string | undefined {
  if (id.startsWith('catalogues/')) return 'Specification';
  return sections.find(({ slug }) => id === slug || id.startsWith(slug + '/'))?.label;
}
