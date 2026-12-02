import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* 02.12.2026 — голосование жюри: PDF и архивы заявок, разложенные на картинки.
   Два новых поля заявки, существующие данные не меняются. */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "award_applications" ADD COLUMN IF NOT EXISTS "jury_derived" jsonb;
  ALTER TABLE "award_applications" ADD COLUMN IF NOT EXISTS "jury_derived_failed" jsonb;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "award_applications" DROP COLUMN IF EXISTS "jury_derived";
  ALTER TABLE "award_applications" DROP COLUMN IF EXISTS "jury_derived_failed";
  `)
}
