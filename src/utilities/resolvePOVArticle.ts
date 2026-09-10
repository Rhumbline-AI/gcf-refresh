import type { Media, Post } from '@/payload-types'

/** One row in the POV Articles block (linked post + optional legacy manual fields). */
export type POVArticleItem = {
  post?: (number | null) | Post
  listingSummary?: string | null
  /** @deprecated Legacy manual entry — use `post` instead */
  logo?: (number | null) | Media
  /** @deprecated Legacy manual entry — use `post` instead */
  title?: string
  /** @deprecated Legacy manual entry — use `post` instead */
  description?: string | null
  /** @deprecated Legacy manual entry — use `post` instead */
  link?: string | null
}

export type ResolvedPOVArticle = {
  title: string
  logoUrl: string | null
  description: string | null
  link: string | null
}

const getMediaUrl = (media: unknown): string | null => {
  if (media && typeof media === 'object' && 'url' in media && typeof media.url === 'string') {
    return media.url
  }
  return null
}

const SITE_HOSTS = new Set(['www.gcfactory.com', 'gcfactory.com', 'gcf-refresh-2026.vercel.app'])

/**
 * Turn leftover absolute site URLs into same-origin paths so POV links stay
 * on gcfactory.com even if a CMS row still stores a vercel.app / apex URL.
 */
export const normalizePOVLink = (link?: string | null): string | null => {
  const trimmed = link?.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('/')) return trimmed

  try {
    const url = new URL(trimmed)
    if (SITE_HOSTS.has(url.hostname)) {
      let pathname = url.pathname
      try {
        pathname = decodeURIComponent(url.pathname)
      } catch {
        // Keep the encoded path if it isn't valid URI encoding.
      }
      return `${pathname}${url.search}` || '/'
    }
  } catch {
    // Not an absolute URL — keep as-is.
  }

  return trimmed
}

/**
 * Resolves a POV listing row from a linked Post (preferred) or legacy manual fields.
 */
export const resolvePOVArticle = (item: POVArticleItem): ResolvedPOVArticle | null => {
  const post = typeof item.post === 'object' && item.post !== null ? item.post : null

  if (post) {
    return {
      title: post.title,
      logoUrl: getMediaUrl(post.publicationLogo),
      description: item.listingSummary?.trim() || post.meta?.description?.trim() || null,
      link: post.slug ? `/posts/${post.slug}` : null,
    }
  }

  // Legacy manual entries (existing POV rows before post linking)
  if (!item.title?.trim()) return null

  return {
    title: item.title,
    logoUrl: getMediaUrl(item.logo),
    description: item.description?.trim() || null,
    link: normalizePOVLink(item.link),
  }
}
