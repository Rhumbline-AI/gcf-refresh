import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "team_members" ADD COLUMN IF NOT EXISTS "childhood_photo_id" integer;

  DO $$ BEGIN
    ALTER TABLE "team_members" ADD CONSTRAINT "team_members_childhood_photo_id_media_id_fk" FOREIGN KEY ("childhood_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION
    WHEN duplicate_object THEN null;
  END $$;

  CREATE INDEX IF NOT EXISTS "team_members_childhood_photo_idx" ON "team_members" USING btree ("childhood_photo_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "team_members" DROP CONSTRAINT IF EXISTS "team_members_childhood_photo_id_media_id_fk";
  DROP INDEX IF EXISTS "team_members_childhood_photo_idx";
  ALTER TABLE "team_members" DROP COLUMN IF EXISTS "childhood_photo_id";`)
}
