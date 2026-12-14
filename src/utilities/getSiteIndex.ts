import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { cacheTags } from './cacheTags'
import { richTextToPlainText, truncateText } from './richTextToPlainText'

export type SiteIndexEntry = {
  slug: string
  path: string
  title: string
  description: string | null
  updatedAt: string
  publishedAt?: string | null
}

export type SiteIndexTeamMember = {
  name: string
  jobTitle: string | null
}

export type SiteIndex = {
  pages: SiteIndexEntry[]
  posts: SiteIndexEntry[]
  projects: SiteIndexEntry[]
  /** Empty until the Team page is published, so unpublished bios never leak into llms.txt. */
  team: SiteIndexTeamMember[]
}

/**
 * Every published, indexable URL on the site with a short summary. Feeds the
 * sitemap, llms.txt, and the CollectionPage/ItemList structured data. Busted by
 * the same collection tags the revalidate hooks already fire.
 */
export const getSiteIndex = unstable_cache(
  async (): Promise<SiteIndex> => {
    const payload = await getPayload({ config: configPromise })

    const [pages, posts, projects] = await Promise.all([
      payload.find({
        collection: 'pages',
        draft: false,
        depth: 0,
        limit: 1000,
        overrideAccess: false,
        pagination: false,
        where: { _status: { equals: 'published' } },
        select: { slug: true, title: true, updatedAt: true, meta: { description: true } },
      }),
      payload.find({
        collection: 'posts',
        draft: false,
        depth: 0,
        limit: 1000,
        overrideAccess: false,
        pagination: false,
        sort: '-publishedAt',
        where: { _status: { equals: 'published' } },
        select: {
          slug: true,
          title: true,
          updatedAt: true,
          publishedAt: true,
          content: true,
          meta: { description: true },
        },
      }),
      payload.find({
        collection: 'projects',
        depth: 0,
        limit: 1000,
        overrideAccess: false,
        pagination: false,
        select: {
          slug: true,
          title: true,
          clientName: true,
          campaignTitle: true,
          workBubbleHoverText: true,
          subtitle: true,
          updatedAt: true,
          meta: { description: true },
        },
      }),
    ])

    const teamPagePublished = pages.docs.some((p) => p.slug === 'team')
    const teamPage = teamPagePublished
      ? await payload.find({
          collection: 'pages',
          draft: false,
          depth: 1,
          limit: 1,
          overrideAccess: false,
          pagination: false,
          where: { slug: { equals: 'team' } },
          select: { layout: true },
        })
      : null

    const team: SiteIndexTeamMember[] = []
    for (const block of teamPage?.docs[0]?.layout ?? []) {
      if (block.blockType !== 'teamBios') continue
      for (const member of block.members ?? []) {
        if (typeof member === 'object' && member) {
          team.push({ name: member.name, jobTitle: member.jobTitle?.trim() || null })
        }
      }
    }

    return {
      pages: pages.docs
        .filter((p): p is typeof p & { slug: string } => Boolean(p.slug))
        .map((p) => ({
          slug: p.slug,
          path: p.slug === 'home' ? '/' : `/${p.slug}`,
          title: p.title,
          description: p.meta?.description?.trim() || null,
          updatedAt: p.updatedAt,
        })),
      posts: posts.docs
        .filter((p): p is typeof p & { slug: string } => Boolean(p.slug))
        .map((p) => ({
          slug: p.slug,
          path: `/posts/${p.slug}`,
          title: p.title,
          description:
            p.meta?.description?.trim() || truncateText(richTextToPlainText(p.content)) || null,
          updatedAt: p.updatedAt,
          publishedAt: p.publishedAt,
        })),
      projects: projects.docs
        .filter((p): p is typeof p & { slug: string } => Boolean(p.slug))
        .map((p) => ({
          slug: p.slug,
          path: `/work/${p.slug}`,
          title: p.campaignTitle
            ? `${p.campaignTitle} — ${p.clientName || p.title}`
            : p.clientName || p.title,
          description:
            p.meta?.description?.trim() ||
            p.subtitle?.trim() ||
            p.workBubbleHoverText?.trim() ||
            null,
          updatedAt: p.updatedAt,
        })),
      team,
    }
  },
  ['site-index'],
  {
    tags: [
      cacheTags.collection('pages'),
      cacheTags.collection('posts'),
      cacheTags.collection('projects'),
      cacheTags.collection('team-members'),
    ],
    revalidate: 3600,
  },
)
