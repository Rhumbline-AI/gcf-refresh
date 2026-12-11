import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_team_bios_first_photo_side" AS ENUM('left', 'right');
  EXCEPTION
    WHEN duplicate_object THEN null;
  END $$;

  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_team_bios_first_photo_side" AS ENUM('left', 'right');
  EXCEPTION
    WHEN duplicate_object THEN null;
  END $$;

  CREATE TABLE IF NOT EXISTS "team_members" (
    "id" serial PRIMARY KEY NOT NULL,
    "name" varchar NOT NULL,
    "job_title" varchar,
    "photo_id" integer,
    "bio" jsonb,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "pages_blocks_team_bios" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "title" varchar DEFAULT 'Our Team',
    "first_photo_side" "enum_pages_blocks_team_bios_first_photo_side" DEFAULT 'left',
    "block_name" varchar
  );

  CREATE TABLE IF NOT EXISTS "_pages_v_blocks_team_bios" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar DEFAULT 'Our Team',
    "first_photo_side" "enum__pages_v_blocks_team_bios_first_photo_side" DEFAULT 'left',
    "_uuid" varchar,
    "block_name" varchar
  );

  ALTER TABLE "pages_rels" ADD COLUMN IF NOT EXISTS "team_members_id" integer;
  ALTER TABLE "_pages_v_rels" ADD COLUMN IF NOT EXISTS "team_members_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "team_members_id" integer;

  DO $$ BEGIN
    ALTER TABLE "team_members" ADD CONSTRAINT "team_members_photo_id_media_id_fk"
      FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION
    WHEN duplicate_object THEN null;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "pages_blocks_team_bios" ADD CONSTRAINT "pages_blocks_team_bios_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION
    WHEN duplicate_object THEN null;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "_pages_v_blocks_team_bios" ADD CONSTRAINT "_pages_v_blocks_team_bios_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION
    WHEN duplicate_object THEN null;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_team_members_fk"
      FOREIGN KEY ("team_members_id") REFERENCES "public"."team_members"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION
    WHEN duplicate_object THEN null;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_team_members_fk"
      FOREIGN KEY ("team_members_id") REFERENCES "public"."team_members"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION
    WHEN duplicate_object THEN null;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_team_members_fk"
      FOREIGN KEY ("team_members_id") REFERENCES "public"."team_members"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION
    WHEN duplicate_object THEN null;
  END $$;

  CREATE INDEX IF NOT EXISTS "team_members_photo_idx" ON "team_members" USING btree ("photo_id");
  CREATE INDEX IF NOT EXISTS "team_members_updated_at_idx" ON "team_members" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "team_members_created_at_idx" ON "team_members" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "pages_blocks_team_bios_order_idx" ON "pages_blocks_team_bios" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "pages_blocks_team_bios_parent_id_idx" ON "pages_blocks_team_bios" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "pages_blocks_team_bios_path_idx" ON "pages_blocks_team_bios" USING btree ("_path");
  CREATE INDEX IF NOT EXISTS "_pages_v_blocks_team_bios_order_idx" ON "_pages_v_blocks_team_bios" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "_pages_v_blocks_team_bios_parent_id_idx" ON "_pages_v_blocks_team_bios" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "_pages_v_blocks_team_bios_path_idx" ON "_pages_v_blocks_team_bios" USING btree ("_path");
  CREATE INDEX IF NOT EXISTS "pages_rels_team_members_id_idx" ON "pages_rels" USING btree ("team_members_id");
  CREATE INDEX IF NOT EXISTS "_pages_v_rels_team_members_id_idx" ON "_pages_v_rels" USING btree ("team_members_id");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_team_members_id_idx" ON "payload_locked_documents_rels" USING btree ("team_members_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "pages_rels" DROP CONSTRAINT IF EXISTS "pages_rels_team_members_fk";
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT IF EXISTS "_pages_v_rels_team_members_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_team_members_fk";

  DROP INDEX IF EXISTS "pages_rels_team_members_id_idx";
  DROP INDEX IF EXISTS "_pages_v_rels_team_members_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_team_members_id_idx";

  ALTER TABLE "pages_rels" DROP COLUMN IF EXISTS "team_members_id";
  ALTER TABLE "_pages_v_rels" DROP COLUMN IF EXISTS "team_members_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "team_members_id";

  DROP TABLE IF EXISTS "pages_blocks_team_bios" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_team_bios" CASCADE;
  DROP TABLE IF EXISTS "team_members" CASCADE;

  DROP TYPE IF EXISTS "public"."enum_pages_blocks_team_bios_first_photo_side";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_team_bios_first_photo_side";
  `)
}
