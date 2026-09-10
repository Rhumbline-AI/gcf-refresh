/**
 * Relink legacy POV listing rows (absolute vercel.app / gcfactory.com URLs)
 * to their matching Posts so the frontend uses relative `/posts/{slug}` links.
 *
 * Run:
 *   pnpm relink:pov
 *
 * Safe to re-run — skips rows that already have a post relationship.
 */
import path from 'path'
import { fileURLToPath } from 'url'
import { config as loadEnv } from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Target the production database — that's where the live POV page lives.
loadEnv({ path: path.resolve(__dirname, '../.env.production.local') })
loadEnv({ path: path.resolve(__dirname, '../.env.production') })

const { getPayload } = await import('payload')
const config = (await import('../src/payload.config.ts')).default

const POV_SLUG = 'pov'

const postIdOf = (post) => {
  if (post == null) return null
  if (typeof post === 'object') return post.id ?? null
  return post
}

const slugFromLink = (link) => {
  if (typeof link !== 'string' || !link.trim()) return null

  try {
    const url = new URL(link.trim(), 'https://www.gcfactory.com')
    const match = url.pathname.match(/\/posts\/(.+)$/)
    if (!match) return null
    return decodeURIComponent(match[1]).replace(/\/$/, '')
  } catch {
    return null
  }
}

async function main() {
  const payload = await getPayload({ config })

  const pages = await payload.find({
    collection: 'pages',
    where: { slug: { equals: POV_SLUG } },
    limit: 1,
    depth: 0,
    draft: false,
  })

  const page = pages.docs[0]
  if (!page) {
    throw new Error(`No published page with slug "${POV_SLUG}" found.`)
  }

  const layout = Array.isArray(page.layout) ? page.layout : []
  const blockIndex = layout.findIndex((block) => block.blockType === 'povArticles')
  if (blockIndex === -1) {
    throw new Error('POV page has no povArticles block.')
  }

  const block = layout[blockIndex]
  const articles = Array.isArray(block.articles) ? block.articles : []
  if (articles.length === 0) {
    console.log('POV articles array is empty. Nothing to do.')
    process.exit(0)
  }

  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    limit: 1000,
    pagination: false,
    depth: 0,
    select: { slug: true, title: true },
  })

  const postsBySlug = new Map(
    posts.docs
      .filter((post) => typeof post.slug === 'string' && post.slug.length > 0)
      .map((post) => [post.slug, post]),
  )

  let changed = 0
  const updatedArticles = articles.map((article) => {
    if (postIdOf(article.post)) {
      console.log(`✓ Already linked: ${article.title || article.post}`)
      return article
    }

    const slug = slugFromLink(article.link)
    if (!slug) {
      console.warn(`✗ No /posts/ slug in link for "${article.title || '(untitled)'}": ${article.link}`)
      return article
    }

    const post = postsBySlug.get(slug)
    if (!post) {
      console.warn(`✗ No published post matching slug "${slug}" (${article.title})`)
      return article
    }

    changed += 1
    console.log(`→ Linking "${article.title}" → post ${post.id} (${post.slug})`)

    return {
      ...article,
      post: post.id,
      listingSummary: article.listingSummary?.trim() || article.description?.trim() || article.listingSummary,
    }
  })

  if (changed === 0) {
    console.log('\nAll POV rows already linked. Nothing to update.')
    process.exit(0)
  }

  const nextLayout = layout.map((block, index) =>
    index === blockIndex ? { ...block, articles: updatedArticles } : block,
  )

  await payload.update({
    collection: 'pages',
    id: page.id,
    draft: false,
    context: { disableRevalidate: true },
    data: {
      layout: nextLayout,
      _status: 'published',
    },
  })

  console.log(`\nUpdated POV page (id: ${page.id}). Relinked ${changed} of ${articles.length} rows.`)
  process.exit(0)
}

main().catch((err) => {
  console.error('Relink failed:', err)
  process.exit(1)
})
