import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_capabilities" ALTER COLUMN "title" SET DEFAULT 'Built to move brands further';
  ALTER TABLE "pages_blocks_methodology" ALTER COLUMN "subtitle" DROP DEFAULT;
  ALTER TABLE "pages_blocks_methodology" ALTER COLUMN "definition" SET DEFAULT 'We sit with your teams, learn your business, and solve problems alongside the people closest to them to identify:';
  ALTER TABLE "_pages_v_blocks_capabilities" ALTER COLUMN "title" SET DEFAULT 'Built to move brands further';
  ALTER TABLE "_pages_v_blocks_methodology" ALTER COLUMN "subtitle" DROP DEFAULT;
  ALTER TABLE "_pages_v_blocks_methodology" ALTER COLUMN "definition" SET DEFAULT 'We sit with your teams, learn your business, and solve problems alongside the people closest to them to identify:';
  ALTER TABLE "projects" ALTER COLUMN "growth_fuel_heading" SET DEFAULT 'Execution';`)

  await db.execute(sql`
  UPDATE "projects" SET "growth_fuel_heading" = 'Execution' WHERE "growth_fuel_heading" = 'Growth Fuel';
  UPDATE "pages_blocks_about_methodology_items" SET "label" = 'INTELLIGENCE SESSIONS' WHERE "label" = 'GROWTH FUEL UPS';
  UPDATE "_pages_v_blocks_about_methodology_items" SET "label" = 'INTELLIGENCE SESSIONS' WHERE "label" = 'GROWTH FUEL UPS';
  UPDATE "pages_blocks_faq_items" SET "answer" = replace("answer"::text, '"Growth Fuel Up"', '"Intelligence Session"')::jsonb WHERE "answer"::text LIKE '%"Growth Fuel Up"%';
  UPDATE "_pages_v_blocks_faq_items" SET "answer" = replace("answer"::text, '"Growth Fuel Up"', '"Intelligence Session"')::jsonb WHERE "answer"::text LIKE '%"Growth Fuel Up"%';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_capabilities" ALTER COLUMN "title" SET DEFAULT 'Where Growth Fuel Ignites';
  ALTER TABLE "pages_blocks_methodology" ALTER COLUMN "subtitle" SET DEFAULT 'We engineer combustible ideas.';
  ALTER TABLE "pages_blocks_methodology" ALTER COLUMN "definition" SET DEFAULT 'Combustible idea (n.): An idea charged with enough energy, relevance, and emotional spark to spread rapidly.';
  ALTER TABLE "_pages_v_blocks_capabilities" ALTER COLUMN "title" SET DEFAULT 'Where Growth Fuel Ignites';
  ALTER TABLE "_pages_v_blocks_methodology" ALTER COLUMN "subtitle" SET DEFAULT 'We engineer combustible ideas.';
  ALTER TABLE "_pages_v_blocks_methodology" ALTER COLUMN "definition" SET DEFAULT 'Combustible idea (n.): An idea charged with enough energy, relevance, and emotional spark to spread rapidly.';
  ALTER TABLE "projects" ALTER COLUMN "growth_fuel_heading" SET DEFAULT 'Growth Fuel';`)

  await db.execute(sql`
  UPDATE "projects" SET "growth_fuel_heading" = 'Growth Fuel' WHERE "growth_fuel_heading" = 'Execution';
  UPDATE "pages_blocks_about_methodology_items" SET "label" = 'GROWTH FUEL UPS' WHERE "label" = 'INTELLIGENCE SESSIONS';
  UPDATE "_pages_v_blocks_about_methodology_items" SET "label" = 'GROWTH FUEL UPS' WHERE "label" = 'INTELLIGENCE SESSIONS';
  UPDATE "pages_blocks_faq_items" SET "answer" = replace("answer"::text, '"Intelligence Session"', '"Growth Fuel Up"')::jsonb WHERE "answer"::text LIKE '%"Intelligence Session"%';
  UPDATE "_pages_v_blocks_faq_items" SET "answer" = replace("answer"::text, '"Intelligence Session"', '"Growth Fuel Up"')::jsonb WHERE "answer"::text LIKE '%"Intelligence Session"%';`)
}
