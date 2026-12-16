import { getServerSideURL } from '@/utilities/getURL'
import { getSiteIndex, type SiteIndexEntry } from '@/utilities/getSiteIndex'
import { LLMS_SUMMARY, SITE_DESCRIPTION } from '@/utilities/siteMetadata'
import { ORGANIZATION_NAME, SOCIAL_PROFILES } from '@/utilities/structuredData'

export const revalidate = 3600

const CORE_PAGE_ORDER = ['home', 'about', 'work', 'pov', 'team', 'faq', 'contact']

const PROFILE_LABELS: Record<keyof typeof SOCIAL_PROFILES, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  bbb: 'Better Business Bureau',
}

const line = (siteUrl: string, entry: SiteIndexEntry, label = entry.title) =>
  `- [${label}](${siteUrl}${encodeURI(entry.path)})${entry.description ? `: ${entry.description}` : ''}`

export async function GET() {
  const siteUrl = getServerSideURL()
  const { pages, posts, projects, team } = await getSiteIndex()

  const corePages = [...pages].sort((a, b) => {
    const ai = CORE_PAGE_ORDER.indexOf(a.slug)
    const bi = CORE_PAGE_ORDER.indexOf(b.slug)
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
  })

  const sections = [
    `# ${ORGANIZATION_NAME} (GCF)`,
    `> ${SITE_DESCRIPTION}`,
    LLMS_SUMMARY,
    `## Core pages\n\n${corePages
      .map((p) => line(siteUrl, p, p.slug === 'home' ? 'Home' : p.title))
      .join('\n')}`,
    team.length
      ? `## Leadership team\n\n${team
          .map((m) => `- ${m.name}${m.jobTitle ? `, ${m.jobTitle}` : ''}`)
          .join('\n')}\n\nFull bios: ${siteUrl}/team`
      : null,
    posts.length
      ? `## Point of view (articles and press)\n\n${posts.map((p) => line(siteUrl, p)).join('\n')}`
      : null,
    projects.length
      ? `## Work (case studies)\n\n${projects.map((p) => line(siteUrl, p)).join('\n')}`
      : null,
    `## Contact and profiles\n\n- [Contact](${siteUrl}/contact)\n${Object.entries(SOCIAL_PROFILES)
      .map(([name, url]) => `- [${PROFILE_LABELS[name as keyof typeof SOCIAL_PROFILES]}](${url})`)
      .join('\n')}`,
  ]

  return new Response(`${sections.filter(Boolean).join('\n\n')}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
