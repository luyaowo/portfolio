import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

function xml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export const GET: APIRoute = async ({ site }) => {
  const posts = await getCollection('writing');
  posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

  const items = posts.map(({ slug, data }) => {
    const link = xml(new URL(`/writing/${slug}/`, site).href);
    const summary = data.summary?.trim();
    return `    <item>
      <title>${xml(data.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${data.date.toUTCString()}</pubDate>
      ${summary ? `<description>${xml(summary)}</description>` : ''}
      ${(data.tags ?? []).map(tag => `<category>${xml(tag)}</category>`).join('\n      ')}
    </item>`;
  });

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>路遥知玛丽 · 文章与思考</title>
    <link>${new URL('/writing/', site).href}</link>
    <description>AI 研究、造物实践与个人随笔。</description>
    <language>zh-CN</language>
    <atom:link href="${new URL('/rss.xml', site).href}" rel="self" type="application/rss+xml" />
${items.join('\n')}
  </channel>
</rss>`;
  return new Response(feed, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
