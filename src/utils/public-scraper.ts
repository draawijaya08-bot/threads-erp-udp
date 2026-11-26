import axios from 'axios';

export interface PublicPostMetadata {
  url: string;
  author?: string;
  title?: string;
  text?: string;
  imageUrl?: string;
  likeCount?: number;
  publishedTime?: string;
}

export interface DiscoveredThreadLink {
  title: string;
  url: string;
  author?: string;
  text?: string;
  snippet?: string;
  likeCount?: number;
  publishedTime?: string;
}

const SSR_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'none',
};

const BOT_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
};

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function extractMetaTag(html: string, propertyOrName: string): string | undefined {
  const regex1 = new RegExp(
    `<meta[^>]+(?:property|name)=["']${propertyOrName}["'][^>]+content=["']([^"']*)["']`,
    'i'
  );
  const match1 = html.match(regex1);
  if (match1?.[1]) return decodeHtmlEntities(match1[1]);

  const regex2 = new RegExp(
    `<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${propertyOrName}["']`,
    'i'
  );
  const match2 = html.match(regex2);
  if (match2?.[1]) return decodeHtmlEntities(match2[1]);

  return undefined;
}

interface RawThreadPost {
  code?: string;
  user?: { username?: string };
  caption?: { text?: string };
  like_count?: number;
  taken_at?: number;
}

function extractPostsFromSsrHtml(html: string): DiscoveredThreadLink[] {
  const sjsBlocks = [...html.matchAll(/<script[^>]*data-sjs[^>]*>([\s\S]*?)<\/script>/g)].map(
    (m) => m[1] || ''
  );

  const seenUrls = new Set<string>();
  const results: DiscoveredThreadLink[] = [];

  const walk = (node: unknown): void => {
    if (!node || typeof node !== 'object') return;
    const record = node as Record<string, unknown>;

    const candidatePost = record as unknown as RawThreadPost;
    if (
      typeof candidatePost.code === 'string' &&
      typeof candidatePost.user?.username === 'string' &&
      typeof candidatePost.caption?.text === 'string'
    ) {
      const username = candidatePost.user.username;
      const code = candidatePost.code;
      const text = candidatePost.caption.text.trim();
      if (text) {
        const url = `https://www.threads.com/@${username}/post/${code}`;
        if (!seenUrls.has(url)) {
          seenUrls.add(url);
          results.push({
            title: `@${username}: ${text.slice(0, 90)}${text.length > 90 ? '...' : ''}`,
            url,
            author: `@${username}`,
            text,
            snippet: text.slice(0, 280),
            likeCount: candidatePost.like_count,
            publishedTime: candidatePost.taken_at
              ? new Date(candidatePost.taken_at * 1000).toISOString()
              : undefined,
          });
        }
      }
    }

    for (const val of Object.values(record)) {
      walk(val);
    }
  };

  for (const block of sjsBlocks) {
    if (block.includes('"caption"') || block.includes('thread_items')) {
      try {
        walk(JSON.parse(block));
      } catch {
        // Ignore malformed JSON script block
      }
    }
  }

  return results;
}

/**
 * Fetch metadata & full thread posts from a public Threads post URL without requiring Meta OAuth
 */
export async function fetchPublicPostUrl(postUrl: string): Promise<PublicPostMetadata> {
  const normalizedUrl = postUrl.replace('threads.net', 'threads.com');
  const requestedAuthorMatch = normalizedUrl.match(/threads\.(?:com|net)\/@([^/?#]+)/i);
  const requestedAuthor = requestedAuthorMatch?.[1] ? `@${requestedAuthorMatch[1]}` : undefined;
  const requestedCodeMatch = normalizedUrl.match(/\/post\/([A-Za-z0-9_-]+)/i);
  const requestedCode = requestedCodeMatch?.[1];

  try {
    const ssrRes = await axios.get<string>(normalizedUrl, {
      headers: SSR_HEADERS,
      timeout: 15000,
      responseType: 'text',
    });
    const posts = extractPostsFromSsrHtml(ssrRes.data || '');
    const matchingPosts = requestedAuthor
      ? posts.filter((p) => p.author?.toLowerCase() === requestedAuthor.toLowerCase())
      : posts;
    const exactPost = requestedCode
      ? posts.find((p) => p.url.includes(`/post/${requestedCode}`))
      : matchingPosts[0];

    if (matchingPosts.length > 0 || exactPost) {
      const targetPosts = matchingPosts.length > 0 ? matchingPosts : exactPost ? [exactPost] : [];
      const authorThreadText = targetPosts
        .map((p) => p.text)
        .filter(Boolean)
        .join('\n\n---\n\n');
      return {
        url: normalizedUrl,
        author: exactPost?.author || requestedAuthor,
        title: exactPost?.title || targetPosts[0]?.title,
        text: authorThreadText || exactPost?.text,
        likeCount: exactPost?.likeCount ?? targetPosts[0]?.likeCount,
        publishedTime: exactPost?.publishedTime ?? targetPosts[0]?.publishedTime,
      };
    }
  } catch {
    // Fallback to OpenGraph bot fetch below
  }

  const response = await axios.get<string>(normalizedUrl, {
    headers: BOT_HEADERS,
    timeout: 15000,
    responseType: 'text',
  });

  const html = response.data || '';
  const ogTitle = extractMetaTag(html, 'og:title');
  const ogDesc = extractMetaTag(html, 'og:description') || extractMetaTag(html, 'description');
  const ogImage = extractMetaTag(html, 'og:image');

  const authorMatch = normalizedUrl.match(/threads\.(?:com|net)\/@([^/?#]+)/i);
  const author = authorMatch?.[1] ? `@${authorMatch[1]}` : ogTitle;

  return {
    url: normalizedUrl,
    author,
    title: ogTitle,
    text: ogDesc,
    imageUrl: ogImage,
  };
}

/**
 * Discover public Threads posts matching a keyword directly from Threads.com SSR search (no OAuth token required)
 */
export async function discoverPublicThreads(
  query: string,
  limit = 10
): Promise<DiscoveredThreadLink[]> {
  const response = await axios.get<string>('https://www.threads.com/search', {
    params: {
      q: query,
      serp_type: 'default',
    },
    headers: SSR_HEADERS,
    timeout: 15000,
    responseType: 'text',
  });

  const posts = extractPostsFromSsrHtml(response.data || '');
  return posts.slice(0, limit);
}
