import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Approved copy: docs/seo/creative-intelligence-copy-sheet.md
// Meta titles render verbatim, so each one carries its own "| GCF".

const PREVIOUS_PAGE_TITLE = 'GCF | Creative, Strategy & Production Agency'

const pageMeta: Record<string, { title: string; description: string }> = {
  home: {
    title: 'GCF | Creative, Strategy and Production Agency',
    description:
      'GCF is a creative, strategy and production agency. Senior talent embeds with your teams to find the one thing that changes everything and scale it.',
  },
  about: {
    title: 'About GCF | Less Process, More Power',
    description:
      "Senior leaders from the world's largest agency networks, working as one team with yours. Fewer layers, faster execution, and stronger business results.",
  },
  work: {
    title: 'Case Studies: Nike, USAA, Tecovas & More | GCF',
    description:
      'Case studies with receipts: a 97% occupancy turnaround for The Venetian, a 24-hour Tecovas sellout, and 45% higher email clicks for USAA.',
  },
  pov: {
    title: 'Point of View: Creative, AI & Brand Growth | GCF',
    description:
      'Essays, press, and perspective from GCF leadership on creative, strategy, AI-native production, in-house agencies, and brand building with less process.',
  },
  faq: {
    title: 'FAQs: How GCF Works, Prices & Uses AI',
    description:
      "Who does the work, how GCF uses AI and Afterburn.AI, how engagements start, how we price projects, and when we are (and aren't) the right fit.",
  },
  contact: {
    title: 'Contact GCF | Bring Us Inside',
    description:
      "If your team is moving slower than your ambition, let's talk. Tell us what you're up against and we'll show you how GCF can help.",
  },
  team: {
    title: 'Leadership Team | GCF',
    description:
      'Meet the senior leaders behind Greatest Common Factory: the people in your working sessions shaping strategy, creative, and production.',
  },
}

const postMeta: Record<string, { title: string; description: string }> = {
  'greatest-common-factory-gcf-relaunches-with-new-leadership-and-focus': {
    title: 'Greatest Common Factory Relaunches with New Leadership | GCF',
    description:
      'GCF relaunches as a creative and strategy boutique giving in-house agencies and overloaded brand managers modular strategy, creative, and AI products.',
  },
  'with-new-leadership-greatest-common-factory-pivots-away-from-aor-model': {
    title: 'GCF Pivots Away From the Agency-of-Record Model',
    description:
      'Austin agency Greatest Common Factory relaunches under new leadership as a creative and strategy resource for in-house agencies and brand managers.',
  },
  'greatest-common-factory-names-courtney-tsitouris-chief-creative-officer': {
    title: 'GCF Names Courtney Tsitouris Chief Creative Officer',
    description:
      "Greatest Common Factory names Courtney Tsitouris Chief Creative Officer as she leads the agency's repositioning and builds out its AI tech stack.",
  },
  'creative-with-receipts-courtney-tsitouris-and-the-evolution-of-greatest-common-factory': {
    title: 'Creative with Receipts: Courtney Tsitouris | GCF',
    description:
      "GCF's first-ever CCO on redefining the creative role as a growth engine, integrating human-centric AI, and staying loyal to business outcomes.",
  },
  'its-time-to-anoint-the-misfits': {
    title: "It's Time to Anoint the Misfits | GCF",
    description:
      'To survive the content generation, brands need their misfits: the people who transcend the org chart but never rise inside a single department.',
  },
  'brands-are-upside-down-on-content': {
    title: 'Brands Are Upside Down on Content | GCF',
    description:
      'Every brand needs more and better content than ever. Why that paradox puts brands at risk, and how to make signal instead of noise.',
  },
  'time-to-reboot-the-shoot': {
    title: 'Time to Reboot the Shoot | GCF',
    description:
      'Production costs are under more scrutiny than ever. Why the traditional shoot needs a reboot, and how brands can get more value from every production.',
  },
  'why-we-killed-the-account-manager': {
    title: 'Why We Killed the Account Manager | GCF',
    description:
      'Why GCF cut the account-management layer and put clients in direct contact with the senior strategists and creatives doing the work.',
  },
  'how-do-you-drink-the-kool-aid-and-not-kill-your-brand-in-the-process': {
    title: 'How to Drink the Kool-Aid Without Killing Your Brand | GCF',
    description:
      "How invested in a client's product can an agency get before it loses the outside perspective that makes it valuable? Lessons on staying objective.",
  },
  'creatives-need-to-lead-the-data-charge': {
    title: 'Creatives Need to Lead the Data Charge | GCF',
    description:
      'As brands pour energy into tracking and targeting, the stakes on relevant creative rise. Why creatives, not just analysts, should lead the data charge.',
  },
  '5-tips-for-in-house-agency-success': {
    title: '5 Tips for In-House Agency Success | GCF',
    description:
      'More advertisers are building in-house agencies. Five practical tips for making an in-house creative team faster, sharper, and more effective.',
  },
  'why-working-harder-doesnt-work': {
    title: "Why Working Harder Doesn't Work | GCF",
    description:
      "We've confused the work required to solve a business problem with the solution itself. Why more hours rarely mean better results.",
  },
  'what-formula1-can-teach-agencies-about-productivity': {
    title: 'What Formula 1 Can Teach Agencies About Productivity | GCF',
    description:
      'Lessons from a day at the Circuit of the Americas: real speed comes from thoughtful, measured action, not frantic effort. What agencies can learn.',
  },
  'who-are-you-and-why-do-i-care': {
    title: 'Who Are You, and Why Do I Care? | GCF',
    description:
      "Most consumers can't connect brands with a higher purpose. Why brands stopped standing for something, and how to rebuild meaning people care about.",
  },
  'the-benefits-of-staying-small-within-large-organizations': {
    title: 'The Benefits of Staying Small in Large Organizations | GCF',
    description:
      'Growth stalls when decision-making gets cumbersome. Why small, fast initiatives beat big campaigns with lofty goals and too many sign-offs.',
  },
}

// Case-study titles stay generated ("Campaign — Client | GCF"); only descriptions are set.
const projectDescriptions: Record<string, string> = {
  'the-venetian-resort-las-vegas':
    "GCF shifted The Venetian's story from suites to dining, filming 17 restaurants in a one-week sprint and driving 97% average hotel occupancy.",
  tecovas:
    "A platform for the modern Western spirit and launch content that sold out Tecovas' limited-edition Python boots in under 24 hours, two years running.",
  'safe-auto':
    'Outspent 60:1, SafeAuto became the voice of reason in a world of nonsense. The campaign lifted new quotes 20% and ended a seven-year sales decline.',
  mars: 'A search-led content strategy for Iams, Sheba, and Greenies: 50+ articles, infographics, and animations that lifted engagement 41% across three brands.',
  'compare-power':
    'The Power Is Yours turned electricity shopping into a competition Texans could win, driving 3 million people to take control of their electric bills.',
  golfsmith:
    "GCF moved Golfsmith from price to performance (golfers don't buy clubs, they buy better swings), lifting traffic 12% and custom-fitting orders 47%.",
  'domain-northside':
    'GCF named and launched Domain Northside, from identity to district system, turning a 600,000-sq-ft development into an Austin destination.',
  'blue-delta':
    "GCF reframed Blue Delta's precision fit as everyday confidence, moving custom denim built for pro athletes into everyday luxury.",
  ifly: 'GCF reframed iFLY around the feeling of flight, turning a bucket-list novelty into a repeat experience with 104% more web traffic and 50% more sales.',
  milton:
    'GCF created Milton Sleep Co., turning 70 years of mattress-making into a DTC launch with 50,000+ sessions in 30 days at under $1.50 per session.',
  empirical:
    'After the "pink slime" crisis, GCF helped BPI become Empirical Foods: a rebrand built on transparency behind $80M in revenue and a 50% production lift.',
  'nolan-ryan-beef':
    '"The Finest for Certain" gave Goodstock by Nolan Ryan proof in a category of empty claims, expanding to 350+ restaurants with 2x partner growth.',
  'the-salt-lick-bbq':
    'Packaging, merch, and daily social took The Salt Lick beyond the pit for its 50th anniversary: 62% more fans and 25% more e-commerce traffic.',
  'hop-doddy':
    "Good Together turned Hopdoddy's local charm into a scalable launch system, delivering 2–3x higher launch traffic and 30–50% more foot traffic.",
  'security-service-federal-credit-union':
    'Modern fairytales made a commodity credit card memorable for Security Service Federal Credit Union, with double-digit engagement gains.',
  'win-reality':
    'With C.C. Sabathia and real hitters, GCF made VR batting practice credible for serious baseball players and more than tripled subscription rates.',
  jordan:
    "44 athlete interviews in 12 cities became a rapid-strike content platform that made Jordan's Breakfast Club relevant to today's high school athletes.",
  nike: "Up to Me turned Jon Jones' relentless work ethic into one of Nike Community's most-watched videos and a lasting Nike Pro Training platform.",
  'usaa-crm':
    "A Creative Sprint rebuilt USAA's Perks emails, from templates to copy and calls to action, improving click-through rates 45% inside a complex organization.",
  mamafus:
    "Black Market, a limited-time test kitchen, let Mama Fu's experiment with new flavors and design, turning a risky rebrand into steady brand evolution.",
  'a-plus-federal-credit-union':
    "Let's Bank on Each Other turned A+ Federal Credit Union's co-op heritage into a modern brand promise, and 77% of people said they'd consider A+.",
  'academy-sports-and-outdoors':
    'GCF gave Academy\'s "Right Stuff" new meaning, shifting the brand from low prices to the everyday adventures the right gear makes possible.',
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const [slug, { title, description }] of Object.entries(pageMeta)) {
    await db.execute(sql`UPDATE "pages" SET "meta_title" = ${title}, "meta_description" = ${description} WHERE "slug" = ${slug}`)
    await db.execute(sql`UPDATE "_pages_v" SET "version_meta_title" = ${title}, "version_meta_description" = ${description}
        WHERE "latest" = true AND "parent_id" IN (SELECT "id" FROM "pages" WHERE "slug" = ${slug})`)
  }

  for (const [slug, { title, description }] of Object.entries(postMeta)) {
    await db.execute(sql`UPDATE "posts" SET "meta_title" = ${title}, "meta_description" = ${description} WHERE "slug" = ${slug}`)
    await db.execute(sql`UPDATE "_posts_v" SET "version_meta_title" = ${title}, "version_meta_description" = ${description}
        WHERE "latest" = true AND "parent_id" IN (SELECT "id" FROM "posts" WHERE "slug" = ${slug})`)
  }

  for (const [slug, description] of Object.entries(projectDescriptions)) {
    await db.execute(sql`UPDATE "projects" SET "meta_description" = ${description} WHERE "slug" = ${slug}`)
  }

  await db.execute(sql`
    UPDATE "pages_blocks_capabilities_items" SET "description" = replace("description", 'chaos and covert.', 'chaos and convert.') WHERE "description" LIKE '%chaos and covert.%';
    UPDATE "_pages_v_blocks_capabilities_items" SET "description" = replace("description", 'chaos and covert.', 'chaos and convert.') WHERE "description" LIKE '%chaos and covert.%'`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const slug of Object.keys(pageMeta)) {
    const title = ['home', 'about', 'pov', 'faq'].includes(slug) ? PREVIOUS_PAGE_TITLE : null
    await db.execute(sql`UPDATE "pages" SET "meta_title" = ${title}, "meta_description" = NULL WHERE "slug" = ${slug}`)
    await db.execute(sql`UPDATE "_pages_v" SET "version_meta_title" = ${title}, "version_meta_description" = NULL
        WHERE "latest" = true AND "parent_id" IN (SELECT "id" FROM "pages" WHERE "slug" = ${slug})`)
  }

  for (const slug of Object.keys(postMeta)) {
    await db.execute(sql`UPDATE "posts" SET "meta_title" = NULL, "meta_description" = NULL WHERE "slug" = ${slug}`)
    await db.execute(sql`UPDATE "_posts_v" SET "version_meta_title" = NULL, "version_meta_description" = NULL
        WHERE "latest" = true AND "parent_id" IN (SELECT "id" FROM "posts" WHERE "slug" = ${slug})`)
  }

  for (const slug of Object.keys(projectDescriptions)) {
    await db.execute(sql`UPDATE "projects" SET "meta_description" = NULL WHERE "slug" = ${slug}`)
  }
}
