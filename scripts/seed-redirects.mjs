/**
 * Adds redirects for legacy case-study URLs from the pre-relaunch site that
 * still get organic/referral traffic but 404 on the new site because the
 * per-campaign pages were consolidated into per-client project pages.
 *
 * Run:
 *   node --import tsx/esm scripts/seed-redirects.mjs
 *
 * Safe to re-run — skips any "from" that already has a redirect.
 */
import path from 'path'
import { fileURLToPath } from 'url'
import { config as loadEnv } from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Target the production database — these old URLs only 404 on the live site.
loadEnv({ path: path.resolve(__dirname, '../.env.production.local') })
loadEnv({ path: path.resolve(__dirname, '../.env.production') })

const { getPayload } = await import('payload')
const config = (await import('../src/payload.config.ts')).default

const REDIRECTS = [
  { from: '/python-case-study', to: '/work/tecovas' },
  { from: '/sa-casestudies', to: '/work/safe-auto' },
]

async function main() {
  const payload = await getPayload({ config })

  for (const { from, to } of REDIRECTS) {
    const existing = await payload.find({
      collection: 'redirects',
      where: { from: { equals: from } },
      limit: 1,
      depth: 0,
    })

    if (existing.docs.length > 0) {
      console.log(`✓ Redirect for ${from} already exists. Skipping.`)
      continue
    }

    const created = await payload.create({
      collection: 'redirects',
      context: { disableRevalidate: true },
      data: {
        from,
        to: {
          type: 'custom',
          url: to,
        },
      },
    })
    console.log(`✓ Created redirect ${from} -> ${to} (id: ${created.id})`)
  }

  console.log('\nDone.')
  process.exit(0)
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
