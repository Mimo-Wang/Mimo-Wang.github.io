import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';

import { site } from './src/site.config.mjs';
import { markdownPlugins } from './src/lib/markdown.mjs';

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    processor: unified({
      remarkPlugins: markdownPlugins.remark,
      rehypePlugins: markdownPlugins.rehype,
    }),
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: true,
    },
  },
});
