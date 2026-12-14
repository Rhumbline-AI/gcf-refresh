import React from 'react'

import type { FAQBlock, Page } from '@/payload-types'
import { getCachedTeamMembersByIds } from '@/utilities/getCachedTeamMembersByIds'
import { getSiteIndex } from '@/utilities/getSiteIndex'
import { getPagePath, SITE_DESCRIPTION } from '@/utilities/siteMetadata'
import {
  breadcrumbNode,
  faqEntities,
  graph,
  itemListNode,
  personNode,
  schemaIds,
  webPageNode,
} from '@/utilities/structuredData'

import { JsonLd } from '.'

const PAGE_TYPES: Record<string, string> = {
  about: 'AboutPage',
  team: 'AboutPage',
  contact: 'ContactPage',
  pov: 'CollectionPage',
  work: 'CollectionPage',
}

/**
 * WebPage + breadcrumb for every CMS page, plus content-derived entities:
 * FAQ blocks become an FAQPage, Team Bios blocks become Person entries, and the
 * POV / Work index pages list their articles and case studies.
 */
export async function PageJsonLd({ page }: { page: Partial<Page> }) {
  const slug = page.slug || 'home'
  const path = getPagePath(slug)
  const isHome = slug === 'home'
  const layout = page.layout ?? []

  const faqBlocks = layout.filter((b): b is FAQBlock => b.blockType === 'faq')
  const questions = faqEntities(faqBlocks)

  const memberIds = layout.flatMap((b) =>
    b.blockType === 'teamBios'
      ? (b.members ?? []).map((m) => (typeof m === 'object' ? m.id : m))
      : [],
  )
  const members = memberIds.length ? await getCachedTeamMembersByIds(memberIds) : []
  const orderedMembers = memberIds
    .map((id) => members.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m))
  const people = orderedMembers.map(personNode)

  const index = slug === 'pov' || slug === 'work' ? await getSiteIndex() : null
  const listEntries = slug === 'pov' ? index?.posts : slug === 'work' ? index?.projects : undefined
  const itemList = listEntries?.length ? itemListNode(path, listEntries) : null

  const type = questions.length ? 'FAQPage' : PAGE_TYPES[slug] || 'WebPage'
  const name = page.meta?.title?.trim() || page.title || 'GCF'

  const webPage = webPageNode({
    path,
    name,
    description: page.meta?.description?.trim() || (isHome ? SITE_DESCRIPTION : null),
    type,
    hasBreadcrumb: !isHome,
    extra: {
      ...(questions.length ? { mainEntity: questions } : {}),
      ...(people.length ? { mainEntity: people.map((p) => ({ '@id': p['@id'] })) } : {}),
      ...(itemList ? { mainEntity: { '@id': itemList['@id'] } } : {}),
      ...(isHome ? { mainEntity: { '@id': schemaIds.organization() } } : {}),
    },
  })

  return (
    <JsonLd
      data={graph(
        webPage,
        !isHome && breadcrumbNode(path, [{ name: page.title || slug, path }]),
        ...people,
        itemList,
      )}
    />
  )
}
