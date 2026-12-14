import type { MetadataRoute } from 'next'
import { getServerSideURL } from '@/utilities/getURL'
import { getSiteIndex } from '@/utilities/getSiteIndex'

export const revalidate = 3600

// Next writes <loc> verbatim, so URLs must be percent-encoded and XML-escaped here.
const toLoc = (siteUrl: string, path: string) =>
  `${siteUrl}${encodeURI(path)}`
    .replace(/&/g, '&amp;')
    .replace(/'/g, '&apos;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getServerSideURL()
  const { pages, posts, projects } = await getSiteIndex()

  return [
    ...pages.map((page) => ({
      url: toLoc(siteUrl, page.path),
      lastModified: page.updatedAt,
      changeFrequency: page.path === '/' ? ('weekly' as const) : ('monthly' as const),
      priority: page.path === '/' ? 1.0 : 0.8,
    })),
    ...posts.map((post) => ({
      url: toLoc(siteUrl, post.path),
      lastModified: post.updatedAt,
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    })),
    ...projects.map((project) => ({
      url: toLoc(siteUrl, project.path),
      lastModified: project.updatedAt,
      changeFrequency: 'yearly' as const,
      priority: 0.7,
    })),
  ]
}
