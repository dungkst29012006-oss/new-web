import Parser from "rss-parser";
import crypto from "crypto";
import { Article, NewsApiResponse, NewsSourceConfig } from "@/types/news";
import { NEWS_SOURCES } from "./sources";

type CustomFeedItem = {
  title?: string;
  link?: string;
  guid?: string;
  pubDate?: string;
  isoDate?: string;
  content?: string;
  contentSnippet?: string;
  "content:encoded"?: string;
  enclosure?: {
    url?: string;
    type?: string;
  };
  "media:content"?:
    | { $?: { url?: string; medium?: string; type?: string } }
    | Array<{ $?: { url?: string; medium?: string; type?: string } }>;
  "media:thumbnail"?:
    | { $?: { url?: string } }
    | Array<{ $?: { url?: string } }>;
  "media:group"?: {
    "media:content"?:
      | { $?: { url?: string } }
      | Array<{ $?: { url?: string } }>;
    "media:thumbnail"?:
      | { $?: { url?: string } }
      | Array<{ $?: { url?: string } }>;
  };
};

const parser = new Parser<Record<string, unknown>, CustomFeedItem>({
  customFields: {
    item: [
      ["media:content", "media:content", { keepArray: true }],
      ["media:thumbnail", "media:thumbnail", { keepArray: true }],
      ["media:group", "media:group"],
      ["content:encoded", "content:encoded"],
    ],
  },
});

const CACHE_TTL_MS = 7 * 60 * 1000; // 7 phút
const FETCH_TIMEOUT_MS = 8500;
const MAX_ITEMS_PER_SOURCE = 8;

let cachedResponse: {
  data: NewsApiResponse;
  expiresAt: number;
} | null = null;

let inFlightPromise: Promise<NewsApiResponse> | null = null;

function cleanHtml(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function isValidImageUrl(url?: string | null): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return false;
  }
  // Ignore tiny tracking pixels or non-image links if obvious
  if (
    trimmed.includes("1x1") ||
    trimmed.includes("pixel") ||
    trimmed.endsWith(".mp3") ||
    trimmed.endsWith(".mp4")
  ) {
    return false;
  }
  return true;
}

function extractThumbnail(item: CustomFeedItem): string | null {
  // 1. media:content
  const mediaContent = item["media:content"];
  if (Array.isArray(mediaContent)) {
    // Prefer largest or first valid image
    for (const entry of mediaContent) {
      const url = entry?.$?.url;
      if (isValidImageUrl(url)) return url;
    }
  } else if (mediaContent && isValidImageUrl(mediaContent.$?.url)) {
    return mediaContent.$.url;
  }

  // 2. media:thumbnail
  const mediaThumb = item["media:thumbnail"];
  if (Array.isArray(mediaThumb)) {
    for (const entry of mediaThumb) {
      const url = entry?.$?.url;
      if (isValidImageUrl(url)) return url;
    }
  } else if (mediaThumb && isValidImageUrl(mediaThumb.$?.url)) {
    return mediaThumb.$.url;
  }

  // 3. media:group
  const mediaGroup = item["media:group"];
  if (mediaGroup) {
    const groupContents = mediaGroup["media:content"];
    if (Array.isArray(groupContents)) {
      for (const entry of groupContents) {
        if (isValidImageUrl(entry?.$?.url)) return entry.$.url;
      }
    } else if (isValidImageUrl(groupContents?.$?.url)) {
      return groupContents.$.url;
    }

    const groupThumbs = mediaGroup["media:thumbnail"];
    if (Array.isArray(groupThumbs)) {
      for (const entry of groupThumbs) {
        if (isValidImageUrl(entry?.$?.url)) return entry.$.url;
      }
    } else if (isValidImageUrl(groupThumbs?.$?.url)) {
      return groupThumbs.$.url;
    }
  }

  // 4. enclosure
  if (item.enclosure?.url && isValidImageUrl(item.enclosure.url)) {
    const type = item.enclosure.type || "";
    if (!type || type.startsWith("image/")) {
      return item.enclosure.url;
    }
  }

  // 5. Fallback: extract <img src="..."> from content:encoded or content
  const htmlCandidates = [item["content:encoded"], item.content].filter(
    Boolean
  ) as string[];
  for (const html of htmlCandidates) {
    const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (match && isValidImageUrl(match[1])) {
      return match[1].replace(/&amp;/g, "&");
    }
  }

  return null;
}

function normalizeDate(isoDate?: string, pubDate?: string): string {
  const raw = isoDate || pubDate;
  if (!raw) return new Date().toISOString();
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString();
  }
  return parsed.toISOString();
}

function makeArticleId(url: string, sourceId: string): string {
  return crypto
    .createHash("sha1")
    .update(`${sourceId}:${url}`)
    .digest("hex")
    .slice(0, 16);
}

async function fetchSingleSource(
  source: NewsSourceConfig
): Promise<Article[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(source.rssUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; NewsTubeRSSReader/1.0; +https://localhost)",
        Accept:
          "application/rss+xml, application/xml, application/atom+xml, text/xml;q=0.9, */*;q=0.8",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const xml = await response.text();
    const feed = await parser.parseString(xml);
    const items = (feed.items || []).slice(0, MAX_ITEMS_PER_SOURCE);

    const articles: Article[] = [];
    for (const item of items) {
      const link = item.link?.trim();
      const title = item.title ? cleanHtml(item.title) : "";
      if (!link || !title) continue;

      const snippetRaw = item.contentSnippet || item.content || "";
      const snippet = cleanHtml(snippetRaw).slice(0, 180);

      articles.push({
        id: makeArticleId(link, source.id),
        title,
        url: link,
        thumbnail: extractThumbnail(item),
        sourceId: source.id,
        sourceName: source.name,
        sourceShortName: source.shortName,
        sourceColor: source.color,
        category: source.category,
        language: source.language,
        publishedAt: normalizeDate(item.isoDate, item.pubDate),
        snippet: snippet || undefined,
      });
    }

    return articles;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchAllNewsFresh(): Promise<NewsApiResponse> {
  const results = await Promise.allSettled(
    NEWS_SOURCES.map((source) => fetchSingleSource(source))
  );

  const allArticles: Article[] = [];
  const failedSources: string[] = [];
  let succeededSources = 0;

  results.forEach((res, idx) => {
    const source = NEWS_SOURCES[idx];
    if (res.status === "fulfilled" && res.value.length > 0) {
      succeededSources += 1;
      allArticles.push(...res.value);
    } else {
      failedSources.push(`${source.name} (${source.id})`);
    }
  });

  // Deduplicate by normalized URL
  const seenUrls = new Set<string>();
  const deduped: Article[] = [];
  for (const article of allArticles) {
    const key = article.url.split("?")[0].toLowerCase();
    if (!seenUrls.has(key)) {
      seenUrls.add(key);
      deduped.push(article);
    }
  }

  // Sort newest first
  deduped.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const payload: NewsApiResponse = {
    articles: deduped,
    fetchedAt: new Date().toISOString(),
    cached: false,
    stats: {
      totalSources: NEWS_SOURCES.length,
      succeededSources,
      failedSources,
    },
  };

  if (deduped.length > 0) {
    cachedResponse = {
      data: payload,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };
  }

  return payload;
}

export async function getAggregatedNews(
  forceRefresh = false
): Promise<NewsApiResponse> {
  const now = Date.now();

  if (!forceRefresh && cachedResponse && cachedResponse.expiresAt > now) {
    return {
      ...cachedResponse.data,
      cached: true,
    };
  }

  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = fetchAllNewsFresh().finally(() => {
    inFlightPromise = null;
  });

  return inFlightPromise;
}
