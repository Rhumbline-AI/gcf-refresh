import type { Metadata } from 'next'
import type { Page as PageType } from '@/payload-types'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { homeStatic } from '@/endpoints/seed/home-static'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PageJsonLd } from '@/components/JsonLd/PageJsonLd'
import { HomePageLivePreview } from './HomePageLivePreview'
import { unstable_cache } from 'next/cache'
import { cacheTags } from '@/utilities/cacheTags'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const pages = await payload.find({
    collection: 'pages',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = pages.docs
    ?.filter((doc) => {
      return doc.slug !== 'home'
    })
    .map(({ slug }) => {
      return { slug }
    })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const params = await paramsPromise
  const { slug = 'home' } = params ?? {}
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/' + decodedSlug
  let page: RequiredDataFromCollectionSlug<'pages'> | null

  page = await queryPageBySlug({
    slug: decodedSlug,
  })

  // Remove this code once your website is seeded
  if (!page && slug === 'home') {
    page = homeStatic
  }

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page
  const isHome = decodedSlug === 'home'
  const isWork = decodedSlug === 'work'
  const hasDotMatrixBg = isWork || decodedSlug === 'team'

  // Pages whose article wrapper should carry a background color so it bleeds
  // up behind the footer's torn-paper shadow (no white gap before the footer).
  const pageBackgrounds: Record<string, string> = {
    faq: '#307fe2',
    pov: '#f7f2ee',
    about: '#ffffff',
  }
  const pageBg = pageBackgrounds[decodedSlug]

  // Pages where the hero (or last block) is responsible for filling the visual
  // area down to the footer overlap — no extra bottom padding on the article.
  const fullBleedSlugs = new Set(['contact'])
  const isFullBleed = fullBleedSlugs.has(decodedSlug)

  return (
    <article
      className={`${isFullBleed ? 'pb-0 min-h-full' : 'pb-56 md:pb-52'} page-${decodedSlug} ${hasDotMatrixBg ? 'dot-matrix-bg' : ''}`}
      style={pageBg ? { backgroundColor: pageBg } : isFullBleed ? { backgroundColor: '#000000' } : undefined}
    >
      <PageClient />
      <PageJsonLd page={page} />
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}

      {isHome ? (
        <HomePageLivePreview initialPage={page as PageType}>
          <RenderBlocks blocks={layout} />
        </HomePageLivePreview>
      ) : (
        <>
          <RenderHero {...hero} />
          <RenderBlocks blocks={layout} />
        </>
      )}
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const params = await paramsPromise
  const { slug = 'home' } = params ?? {}
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryPageBySlug({
    slug: decodedSlug,
  })

  return generateMeta({ doc: page })
}

// Published pages are read through the Next Data Cache (no Neon round-trip on
// warm navigations). The `revalidatePage` hook busts these tags on every edit,
// so content stays fresh. Draft preview always bypasses the cache below.
const getCachedPageBySlug = (slug: string) =>
  unstable_cache(
    async () => {
      const payload = await getPayload({ config: configPromise })
      const result = await payload.find({
        collection: 'pages',
        draft: false,
        depth: 3,
        limit: 1,
        overrideAccess: false,
        pagination: false,
        where: {
          slug: {
            equals: slug,
          },
        },
      })
      return result.docs?.[0] || null
    },
    ['page-by-slug', slug],
    { tags: [cacheTags.collection('pages'), cacheTags.docBySlug('pages', slug)], revalidate: 3600 },
  )()

const queryPageBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  // Draft preview must always be live — never serve cached published data.
  if (draft) {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'pages',
      draft: true,
      depth: 3,
      limit: 1,
      overrideAccess: true,
      pagination: false,
      where: {
        slug: {
          equals: slug,
        },
      },
    })
    return result.docs?.[0] || null
  }

  return getCachedPageBySlug(slug)
})
