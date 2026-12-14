import type { FAQBlock, Media, Post, Project, TeamMember } from '@/payload-types'

import { getServerSideURL } from './getURL'
import { richTextToPlainText, truncateText } from './richTextToPlainText'
import { SITE_DESCRIPTION, SITE_SHORT_NAME } from './siteMetadata'
import type { SiteIndexEntry } from './getSiteIndex'

type Thing = Record<string, unknown>

export const ORGANIZATION_NAME = 'Greatest Common Factory'

export const SOCIAL_PROFILES = {
  instagram: 'https://www.instagram.com/gcfactory/',
  facebook: 'https://www.facebook.com/gcfactory/',
  linkedin: 'https://www.linkedin.com/company/greatest-common-factory/',
  bbb: 'https://www.bbb.org/us/tx/austin/profile/advertising-agencies/greatest-common-factory-0825-1000101465',
} as const

const siteUrl = () => getServerSideURL()
const absolute = (path: string) => (/^https?:\/\//.test(path) ? path : `${siteUrl()}${path}`)

export const schemaIds = {
  organization: () => `${siteUrl()}/#organization`,
  website: () => `${siteUrl()}/#website`,
  webpage: (path: string) => `${absolute(path)}#webpage`,
  breadcrumb: (path: string) => `${absolute(path)}#breadcrumb`,
  person: (name: string) => `${siteUrl()}/team#${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
}

const mediaUrl = (media: unknown): string | undefined => {
  if (!media || typeof media !== 'object') return undefined
  const m = media as Media
  const url = m.sizes?.og?.url || m.url
  return url ? absolute(url) : undefined
}

export const graph = (...nodes: (Thing | null | undefined | false)[]): Thing => ({
  '@context': 'https://schema.org',
  '@graph': nodes.filter(Boolean),
})

export function organizationNode(): Thing {
  return {
    '@type': 'Organization',
    '@id': schemaIds.organization(),
    name: ORGANIZATION_NAME,
    alternateName: SITE_SHORT_NAME,
    url: siteUrl(),
    logo: {
      '@type': 'ImageObject',
      url: absolute('/android-chrome-512x512.png'),
      width: 512,
      height: 512,
    },
    description: SITE_DESCRIPTION,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Austin',
      addressRegion: 'TX',
      addressCountry: 'US',
    },
    sameAs: Object.values(SOCIAL_PROFILES),
  }
}

export function websiteNode(): Thing {
  return {
    '@type': 'WebSite',
    '@id': schemaIds.website(),
    url: siteUrl(),
    name: ORGANIZATION_NAME,
    alternateName: SITE_SHORT_NAME,
    description: SITE_DESCRIPTION,
    publisher: { '@id': schemaIds.organization() },
    inLanguage: 'en-US',
  }
}

export type Crumb = { name: string; path: string }

export function breadcrumbNode(path: string, crumbs: Crumb[]): Thing {
  return {
    '@type': 'BreadcrumbList',
    '@id': schemaIds.breadcrumb(path),
    itemListElement: [{ name: 'Home', path: '/' }, ...crumbs].map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: absolute(crumb.path),
    })),
  }
}

export function webPageNode(args: {
  path: string
  name: string
  description?: string | null
  type?: string | string[]
  hasBreadcrumb?: boolean
  extra?: Thing
}): Thing {
  const { path, name, description, type = 'WebPage', hasBreadcrumb, extra } = args
  return {
    '@type': type,
    '@id': schemaIds.webpage(path),
    url: absolute(path),
    name,
    description: description || undefined,
    isPartOf: { '@id': schemaIds.website() },
    about: { '@id': schemaIds.organization() },
    breadcrumb: hasBreadcrumb ? { '@id': schemaIds.breadcrumb(path) } : undefined,
    inLanguage: 'en-US',
    ...extra,
  }
}

export function faqEntities(blocks: FAQBlock[]): Thing[] {
  return blocks.flatMap((block) =>
    (block.items ?? [])
      .map((item) => ({
        question: item.question?.trim(),
        answer: richTextToPlainText(item.answer),
      }))
      .filter((qa) => qa.question && qa.answer)
      .map((qa) => ({
        '@type': 'Question',
        name: qa.question,
        acceptedAnswer: { '@type': 'Answer', text: qa.answer },
      })),
  )
}

export function personNode(member: TeamMember): Thing {
  const bio = richTextToPlainText(member.bio)
  return {
    '@type': 'Person',
    '@id': schemaIds.person(member.name),
    name: member.name,
    jobTitle: member.jobTitle?.trim() || undefined,
    image: mediaUrl(member.photo),
    description: bio ? truncateText(bio, 300) : undefined,
    url: absolute('/team'),
    worksFor: { '@id': schemaIds.organization() },
  }
}

export function itemListNode(path: string, entries: SiteIndexEntry[]): Thing {
  return {
    '@type': 'ItemList',
    '@id': `${absolute(path)}#itemlist`,
    numberOfItems: entries.length,
    itemListElement: entries.map((entry, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: absolute(entry.path),
      name: entry.title,
    })),
  }
}

export function articleNode(post: Post, description: string): Thing {
  const path = `/posts/${post.slug}`
  const authors = (post.populatedAuthors ?? [])
    .map((a) => a.name?.trim())
    .filter((n): n is string => Boolean(n))
  const image = mediaUrl(post.meta?.image) || mediaUrl(post.heroImage)

  return {
    '@type': 'Article',
    '@id': `${absolute(path)}#article`,
    headline: post.title,
    description,
    url: absolute(path),
    mainEntityOfPage: { '@id': schemaIds.webpage(path) },
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt,
    image: image ? [image] : undefined,
    author: authors.length
      ? authors.map((name) => ({ '@type': 'Person', name, worksFor: { '@id': schemaIds.organization() } }))
      : { '@id': schemaIds.organization() },
    publisher: { '@id': schemaIds.organization() },
    isPartOf: { '@id': schemaIds.website() },
    inLanguage: 'en-US',
  }
}

export function caseStudyNode(project: Project, path: string, description: string): Thing {
  const name = project.campaignTitle
    ? `${project.campaignTitle} — ${project.clientName || project.title}`
    : project.clientName || project.title
  const image = mediaUrl(project.meta?.image) || mediaUrl(project.thumbnail)

  return {
    '@type': 'CreativeWork',
    '@id': `${absolute(path)}#casestudy`,
    name,
    headline: project.subtitle || name,
    description,
    url: absolute(path),
    mainEntityOfPage: { '@id': schemaIds.webpage(path) },
    image,
    genre: 'Case study',
    creator: { '@id': schemaIds.organization() },
    publisher: { '@id': schemaIds.organization() },
    sourceOrganization: project.clientName
      ? { '@type': 'Organization', name: project.clientName }
      : undefined,
    dateModified: project.updatedAt,
  }
}
