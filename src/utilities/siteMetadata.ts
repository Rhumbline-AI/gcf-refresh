import type { Metadata } from 'next'

export const SITE_NAME = 'GCF'
export const SITE_SHORT_NAME = 'GCF'
export const SITE_DEFAULT_TITLE = 'GCF | Creative, Strategy and Production Agency'
export const SITE_DESCRIPTION =
  'GCF is a creative, strategy and production agency. Senior talent embeds with your teams to find the one thing that changes everything and scale it.'

/** Plain-language overview for llms.txt: who GCF is, what it does, who it serves. */
export const LLMS_SUMMARY =
  'GCF (Greatest Common Factory) is an independent creative, strategy and production agency based in Austin, Texas. Instead of working as an agency of record, GCF embeds senior strategists, creatives, and producers directly with in-house teams. It combines brand strategy, creative, and AI-native production (GCF Afterburn.AI) to find the one thing that changes everything for a brand, then scale it across channels. Engagements typically start with Brand Therapy, an Intelligence Session, or a Creative Sprint. Capabilities include branding and positioning, content at scale, broadcast and video production, omnichannel experience, and CRM, website, and digital. Clients have included Nike, Jordan, USAA, Academy Sports + Outdoors, Mars, The Venetian Resort Las Vegas, and Tecovas.'

/** Default social share image — 1200×628, served from /public/og-image.jpg */
export const SITE_OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 628,
  alt: 'Greatest Common Factory (GCF) logo',
} as const

export const defaultTwitter: NonNullable<Metadata['twitter']> = {
  card: 'summary_large_image',
  title: SITE_DEFAULT_TITLE,
  description: SITE_DESCRIPTION,
  images: [SITE_OG_IMAGE.url],
}

export function getPagePath(slug?: string | string[] | null): string {
  if (!slug || slug === 'home') return '/'
  if (Array.isArray(slug)) return `/${slug.join('/')}`
  return `/${slug}`
}

/**
 * Returns the page title verbatim from the CMS SEO field, then the given
 * fallback, then the site default. The CMS value is never auto-suffixed:
 * editors type the full SEO title, so what they type is exactly what renders.
 */
export function formatPageTitle(title?: string | null, fallback?: string | null): string {
  return title?.trim() || fallback?.trim() || SITE_DEFAULT_TITLE
}

/** "Dinner! — The Venetian Resort Las Vegas", falling back to the client or project title. */
export function getProjectTitle(project: {
  campaignTitle?: string | null
  clientName?: string | null
  title?: string | null
}): string {
  const campaign = project.campaignTitle?.trim()
  const client = project.clientName?.trim() || project.title?.trim() || ''
  return campaign ? `${campaign} — ${client}` : client
}

/** "Why We Killed the Account Manager" -> "Why We Killed the Account Manager | GCF" */
export function withBrand(title?: string | null): string | null {
  const trimmed = title?.trim()
  if (!trimmed) return null
  return /\bGCF\b/.test(trimmed) ? trimmed : `${trimmed} | ${SITE_SHORT_NAME}`
}
