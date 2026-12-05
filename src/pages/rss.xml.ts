import rss from '@astrojs/rss';
import type { APIContext } from 'astro';

import { getAllSummaries, sectionLabel } from '../lib/content';
import { site } from '../site.config.mjs';

export async function GET(context: APIContext) {
  const entries = await getAllSummaries();

  return rss({
    title: site.title,
    description: site.description,
    site: context.site ?? site.url,
    items: entries.map((entry) => ({
      title: entry.title,
      pubDate: entry.date,
      description: entry.description ?? entry.title,
      link: entry.url,
      categories: [sectionLabel(entry.section), ...entry.tags],
    })),
    customData: '<language>zh-CN</language>',
  });
}
