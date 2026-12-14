import type { Metadata } from 'next'

import type { Media, Page, Post, Project, Config } from '../payload-types'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'
import { richTextToPlainText, truncateText } from './richTextToPlainText'
import {
  SITE_DESCRIPTION,
  SITE_OG_IMAGE,
  SITE_SHORT_NAME,
  defaultTwitter,
  formatPageTitle,
  getPagePath,
  withBrand,
} from './siteMetadata'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()

  let url = `${serverUrl}${SITE_OG_IMAGE.url}`

  if (image && typeof image === 'object' && 'url' in image) {
    const ogUrl = image.sizes?.og?.url

    url = ogUrl ? serverUrl + ogUrl : serverUrl + image.url
  }

  return url
}

const buildTwitter = (title: string, description: string, imageUrl: string): Metadata['twitter'] => ({
  ...defaultTwitter,
  title,
  description,
  images: [imageUrl],
})

export const generateMeta = async (args: { doc: Partial<Page> | null }): Promise<Metadata> => {
  const { doc } = args

  const ogImage = getImageURL(doc?.meta?.image)
  const description = doc?.meta?.description?.trim() || SITE_DESCRIPTION
  const isHome = !doc?.slug || doc.slug === 'home'
  const title = formatPageTitle(doc?.meta?.title, isHome ? null : withBrand(doc?.title))
  const path = getPagePath(doc?.slug)

  return {
    description,
    openGraph: mergeOpenGraph({
      description,
      images: [
        {
          url: ogImage,
          width: SITE_OG_IMAGE.width,
          height: SITE_OG_IMAGE.height,
          alt: SITE_OG_IMAGE.alt,
        },
      ],
      title,
      url: path,
    }),
    twitter: buildTwitter(title, description, ogImage),
    alternates: {
      canonical: path,
    },
    title,
  }
}

export const generatePostMeta = (args: { post: Partial<Post> | null }): Metadata => {
  const { post } = args

  const path = `/posts/${post?.slug ?? ''}`
  const title = formatPageTitle(post?.meta?.title, withBrand(post?.title))
  const description =
    post?.meta?.description?.trim() ||
    truncateText(richTextToPlainText(post?.content)) ||
    SITE_DESCRIPTION
  const ogImage = getImageURL(post?.meta?.image || post?.heroImage)
  const authors = post?.populatedAuthors?.map((a) => a.name).filter((n): n is string => Boolean(n))

  return {
    description,
    authors: authors?.length ? authors.map((name) => ({ name })) : undefined,
    openGraph: mergeOpenGraph({
      type: 'article',
      description,
      images: [
        {
          url: ogImage,
          width: SITE_OG_IMAGE.width,
          height: SITE_OG_IMAGE.height,
          alt: post?.title || SITE_OG_IMAGE.alt,
        },
      ],
      title,
      url: path,
      publishedTime: post?.publishedAt || undefined,
      modifiedTime: post?.updatedAt || undefined,
      authors: authors?.length ? authors : undefined,
    }),
    twitter: buildTwitter(title, description, ogImage),
    alternates: {
      canonical: path,
    },
    title,
  }
}

export const generateProjectMeta = (args: {
  project: Partial<Project> | null
  path: string
}): Metadata => {
  const { project, path } = args

  const projectTitle = project?.campaignTitle
    ? `${project.campaignTitle} — ${project.clientName || project.title}`
    : project?.title

  const title = formatPageTitle(project?.meta?.title, withBrand(projectTitle))
  const description =
    project?.meta?.description?.trim() ||
    truncateText([project?.subtitle, project?.problem].filter(Boolean).join(' ')) ||
    project?.workBubbleHoverText?.trim() ||
    SITE_DESCRIPTION
  const ogImage = getImageURL(
    project?.meta?.image ||
      (project?.thumbnail && typeof project.thumbnail === 'object' ? project.thumbnail : null),
  )

  return {
    description,
    openGraph: mergeOpenGraph({
      description,
      images: [
        {
          url: ogImage,
          width: SITE_OG_IMAGE.width,
          height: SITE_OG_IMAGE.height,
          alt: projectTitle ? `${projectTitle} — ${SITE_SHORT_NAME}` : SITE_OG_IMAGE.alt,
        },
      ],
      title,
      url: path,
    }),
    twitter: buildTwitter(title, description, ogImage),
    alternates: {
      canonical: path,
    },
    title,
  }
}
