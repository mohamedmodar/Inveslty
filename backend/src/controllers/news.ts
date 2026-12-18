import express from 'express';
import axios from 'axios';

// Read-only headline feed for the Community page.
// Google News RSS has no CORS headers, so the browser cannot read it directly;
// this proxies it, parses the few fields we need and caches them in memory.

const TOPICS: Record<string, string> = {
  property: 'Egypt (intitle:"real estate" OR intitle:property OR intitle:apartments OR intitle:housing) -"Alexandria Real Estate" -Gaza when:30d',
  gold: 'Egypt intitle:gold (price OR prices OR grams OR karat) when:30d',
  currency: 'Egypt intitle:pound (dollar OR exchange OR "central bank") when:30d',
};

const CACHE_MS = 30 * 60 * 1000;
const cache = new Map<string, { at: number; items: NewsItem[] }>();

interface NewsItem {
  title: string;
  link: string;
  source: string;
  sourceUrl: string;
  publishedAt: string;
}

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();

const pick = (block: string, tag: string) => {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return m ? decode(m[1]) : '';
};

const parseRss = (xml: string): NewsItem[] =>
  (xml.match(/<item>[\s\S]*?<\/item>/g) || []).map((block) => {
    const source = pick(block, 'source');
    const sourceUrl = (block.match(/<source url="([^"]+)"/) || [])[1] || '';
    let title = pick(block, 'title');
    // Google appends " - Source" to every title
    if (source && title.endsWith(` - ${source}`)) title = title.slice(0, -(source.length + 3));
    return {
      title,
      link: pick(block, 'link'),
      source,
      sourceUrl,
      publishedAt: pick(block, 'pubDate'),
    };
  })
    .map((item) => {
      const d = new Date(item.publishedAt);
      return { ...item, publishedAt: Number.isNaN(d.getTime()) ? '' : d.toISOString() };
    })
    .filter((item) => item.title && item.link)
    // syndicated stories appear once per outlet; keep the first
    .filter((item, i, all) => all.findIndex((o) => o.title.toLowerCase() === item.title.toLowerCase()) === i)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const getNews = async (req: express.Request, res: express.Response): Promise<any> => {
  const topic = String(req.query.topic || 'property');
  const query = TOPICS[topic];
  if (!query) {
    return res.status(400).json({ message: `Unknown topic. Use one of: ${Object.keys(TOPICS).join(', ')}` });
  }

  const hit = cache.get(topic);
  if (hit && Date.now() - hit.at < CACHE_MS) {
    return res.status(200).json({ topic, items: hit.items, cachedAt: new Date(hit.at).toISOString() });
  }

  try {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
    const { data } = await axios.get<string>(url, { timeout: 10000, responseType: 'text' });
    const items = parseRss(data).slice(0, 30);
    cache.set(topic, { at: Date.now(), items });
    return res.status(200).json({ topic, items, cachedAt: new Date().toISOString() });
  } catch (error) {
    console.error('Error fetching news feed:', (error as Error).message);
    // Serve stale headlines rather than nothing
    if (hit) return res.status(200).json({ topic, items: hit.items, cachedAt: new Date(hit.at).toISOString() });
    return res.status(502).json({ message: 'The news feed is unavailable right now.' });
  }
};
