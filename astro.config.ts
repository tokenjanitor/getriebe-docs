import { existsSync } from 'node:fs';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import { remarkSpecifications } from './src/lib/remark-specifications.ts';
import { sections } from './src/lib/sections.ts';
import { siteBase } from './src/lib/site-paths.ts';

const site = process.env.DOCS_SITE;
const base = siteBase(process.env.DOCS_BASE);
if (site) {
  const url = new URL(site);
  if (url.protocol !== 'https:' || site.replace(/\/$/, '') !== url.origin) {
    throw new Error('DOCS_SITE must be an HTTPS origin.');
  }
}

const sidebar = sections
  .filter(({ slug }) => existsSync(new URL('src/content/docs/' + slug, import.meta.url)))
  .map(({ slug, label }) => ({
    label,
    items: slug === 'specification'
      ? [
          { autogenerate: { directory: 'specification' } },
          { label: 'Catalogues', items: [{ autogenerate: { directory: 'catalogues' } }] },
        ]
      : [{ autogenerate: { directory: slug } }],
  }));

export default defineConfig({
  output: 'static',
  site,
  base: base || '/',
  trailingSlash: 'always',
  server: { host: '127.0.0.1', port: 4321 },
  markdown: { processor: unified({ remarkPlugins: [[remarkSpecifications, base]] }) },
  integrations: [
    starlight({
      title: 'Getriebe',
      description: 'An experimental study of workflow execution and formal verification.',
      logo: {
        light: './src/assets/brand/wordmark-light.svg',
        dark: './src/assets/brand/wordmark-dark.svg',
        replacesTitle: true,
      },
      favicon: '/favicon.svg',
      social: [{
        icon: 'github',
        label: 'getriebe-ts on GitHub',
        href: 'https://github.com/tokenjanitor/getriebe-ts',
      }],
      customCss: [
        '@fontsource-variable/inter',
        '@fontsource-variable/bricolage-grotesque',
        './src/styles/site.css',
      ],
      components: {
        Footer: './src/components/Footer.astro',
        Hero: './src/components/HomeHero.astro',
        PageTitle: './src/components/PageTitle.astro',
      },
      sidebar: [{ label: 'Documentation', slug: 'documentation' }, ...sidebar, { slug: 'roadmap' }],
    }),
    mdx(),
  ],
});
