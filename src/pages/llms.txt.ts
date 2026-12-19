import type { APIContext } from 'astro';
import { getPosts, formatDateLong } from '../lib/posts';
import { contributions, year } from '../lib/open-source';
import { SITE } from '../lib/site';

/** llms.txt: a plain-text map of the site for AI tools (https://llmstxt.org). */
export async function GET(context: APIContext) {
  const site = context.site ?? new URL(SITE.url);
  const abs = (p: string) => new URL(p, site).href;
  const posts = await getPosts();
  const lines = [
    `# ${SITE.author}`,
    '',
    `> ${SITE.description}`,
    '',
    `${SITE.author} goes by "${SITE.handle}" online. Profiles: ${SITE.sameAs.join(', ')}.`,
    '',
    '## Posts',
    '',
    ...posts.map((p) => `- [${p.data.title}](${abs(`/blog/${p.id}/`)}): ${formatDateLong(p.data.date)}. ${p.data.description}`),
    '',
    '## Open source',
    '',
    ...contributions.map((c) => `- [${c.project}](${c.url}) (${c.about}, ${year(c)}): ${c.summary}`),
    '',
    '## Pages',
    '',
    `- [Blogs](${abs('/blog/')}): all posts, by month`,
    `- [Open source](${abs('/open-source/')}): contributions by year, with links to each change`,
    `- [About](${abs('/about/')})`,
    `- [RSS](${abs('/rss.xml')})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
