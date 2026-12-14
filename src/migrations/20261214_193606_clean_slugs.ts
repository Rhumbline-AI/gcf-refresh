import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Old slugs stay reachable: src/middleware.ts 301s any non-slugified path to its clean form.
const POST_SLUGS: [string, string][] = [
  ['the-benefits-of-staying-small-within-large-organizations.', 'the-benefits-of-staying-small-within-large-organizations'],
  ["why-working-harder-doesn't-work", 'why-working-harder-doesnt-work'],
  ['who-are-you,-and-why-do-i-care?', 'who-are-you-and-why-do-i-care'],
  ["how-do-you-'drink-the-kool-aid'-and-not-kill-your-brand-in-the-process?", 'how-do-you-drink-the-kool-aid-and-not-kill-your-brand-in-the-process'],
  ["it's-time-to-anoint-the-misfits", 'its-time-to-anoint-the-misfits'],
  ['greatest-common-factory-names-courtney-tsitouris-chief-creative-officer-', 'greatest-common-factory-names-courtney-tsitouris-chief-creative-officer'],
  ['creative-with-receipts:-courtney-tsitouris-and-the-evolution-of-greatest-common-factory', 'creative-with-receipts-courtney-tsitouris-and-the-evolution-of-greatest-common-factory'],
  ['with-new-leadership,-greatest-common-factory-pivots-away-from-aor-model', 'with-new-leadership-greatest-common-factory-pivots-away-from-aor-model'],
  ['greatest-common-factory-(gcf)-relaunches-with-new-leadership-and-focus', 'greatest-common-factory-gcf-relaunches-with-new-leadership-and-focus'],
]

const PROJECT_SLUGS: [string, string][] = [
  ['academy-sports-&-outdoors', 'academy-sports-and-outdoors'],
  ['a+-federal-credit-union', 'a-plus-federal-credit-union'],
]

const OLD_HOST = 'https://gcf-refresh-2026.vercel.app'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const [from, to] of POST_SLUGS) {
    await db.execute(sql`UPDATE "posts" SET "slug" = ${to} WHERE "slug" = ${from}`)
    await db.execute(sql`UPDATE "_posts_v" SET "version_slug" = ${to} WHERE "version_slug" = ${from}`)
    await db.execute(sql`UPDATE "search" SET "slug" = ${to} WHERE "slug" = ${from}`)
  }

  for (const [from, to] of PROJECT_SLUGS) {
    await db.execute(sql`UPDATE "projects" SET "slug" = ${to} WHERE "slug" = ${from}`)
  }

  // About page "Case study" links were hardcoded to the old Vercel alias, costing a redirect per click.
  for (const table of ['pages_blocks_capabilities_items', '_pages_v_blocks_capabilities_items']) {
    await db.execute(
      sql`UPDATE ${sql.identifier(table)} SET "link_url" = substr("link_url", ${OLD_HOST.length + 1}) WHERE "link_url" LIKE ${`${OLD_HOST}/%`}`,
    )
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const [from, to] of POST_SLUGS) {
    await db.execute(sql`UPDATE "posts" SET "slug" = ${from} WHERE "slug" = ${to}`)
    await db.execute(sql`UPDATE "_posts_v" SET "version_slug" = ${from} WHERE "version_slug" = ${to}`)
    await db.execute(sql`UPDATE "search" SET "slug" = ${from} WHERE "slug" = ${to}`)
  }

  for (const [from, to] of PROJECT_SLUGS) {
    await db.execute(sql`UPDATE "projects" SET "slug" = ${from} WHERE "slug" = ${to}`)
  }
}
