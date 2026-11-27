import { readFile } from 'node:fs/promises';
import { i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';
import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';

const pages = glob({
  pattern: ['src/content/docs/**/*.{md,mdx}', '{specification,catalogues}/**/*.md'],
  generateId: ({ entry, data }) =>
    String(data.slug ?? entry.replace(/^src\/content\/docs\//, '').replace(/\.mdx?$/, '').replace(/\/index$/, '')),
});

const loader: Loader = {
  name: 'getriebe-docs',
  async load(context) {
    await pages.load({
      ...context,
      async parseData(entry) {
        if (entry.filePath && entry.data.title === undefined && /^(specification|catalogues)\//.test(entry.id)) {
          const source = await readFile(entry.filePath, 'utf8');
          const title = source.match(/^# (.+)$/m)?.[1];
          if (!title) throw new Error('Expected a level-one heading in ' + entry.id);
          return context.parseData({ ...entry, data: { ...entry.data, title } });
        }
        return context.parseData(entry);
      },
    });
  },
};

export const collections = {
  docs: defineCollection({ loader, schema: docsSchema() }),
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
};
