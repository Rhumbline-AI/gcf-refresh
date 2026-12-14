import type { MetadataRoute } from 'next'
import { getServerSideURL } from '@/utilities/getURL'

// Crawlers that feed AI search and assistant answers. A bot that matches a named
// group ignores the `*` group, so each group repeats the same disallow list.
const AI_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'DuckAssistBot',
  'meta-externalagent',
]

// Media is served from /api/media/file/*, so it stays crawlable for image search
// and social previews even though the rest of /api is blocked.
const ALLOW = ['/', '/api/media/']
const DISALLOW = ['/admin', '/api/', '/next/', '/search']

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getServerSideURL()

  return {
    rules: [
      { userAgent: '*', allow: ALLOW, disallow: DISALLOW },
      { userAgent: AI_CRAWLERS, allow: ALLOW, disallow: DISALLOW },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  }
}
