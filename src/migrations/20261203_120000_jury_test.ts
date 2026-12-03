import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* 03.12.2026 — голосование жюри: отметка «Тестовый» у кода (ответы не учитываются в итогах).
   Одно новое поле, существующие данные не меняются. */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "jury_members" ADD COLUMN IF NOT EXISTS "test" boolean DEFAULT false;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "jury_members" DROP COLUMN IF EXISTS "test";
  `)
}
