import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* 02.12.2026 — голосование жюри премии.
   Новые таблицы: раунды, члены жюри, бюллетени, отметки, журнал.
   В заявках премии — поля «Для жюри» и статус «Финалист».
   Существующие заявки допускаются к голосованию, кроме отклонённых.
   Ничего не удаляет и не меняет в существующих данных, кроме нового поля jury_eligible.
   (Значение статуса «finalist» в down не убирается: Postgres не удаляет значения enum.) */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_jury_rounds_status" AS ENUM('draft', 'open', 'closed', 'final');
  CREATE TYPE "public"."enum_jury_members_lang" AS ENUM('ru', 'ro', 'en');
  CREATE TYPE "public"."enum_jury_ballots_status" AS ENUM('draft', 'submitted');
  CREATE TYPE "public"."enum_jury_marks_kind" AS ENUM('pick', 'conflict');
  CREATE TYPE "public"."enum_jury_log_action" AS ENUM('login', 'fail', 'pick', 'unpick', 'conflict', 'unconflict', 'abstain', 'submit');
  ALTER TYPE "public"."enum_award_applications_status" ADD VALUE 'finalist';
  CREATE TABLE "jury_rounds_nominations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"quota" numeric NOT NULL,
  	"finalists" numeric,
  	"description_ru" varchar,
  	"description_ro" varchar,
  	"description_en" varchar
  );
  CREATE TABLE "jury_rounds" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"status" "enum_jury_rounds_status" DEFAULT 'draft' NOT NULL,
  	"opens_at" timestamp(3) with time zone NOT NULL,
  	"closes_at" timestamp(3) with time zone NOT NULL,
  	"show_authors" boolean DEFAULT true,
  	"allow_comments" boolean DEFAULT true,
  	"intro_ru" varchar,
  	"intro_ro" varchar,
  	"intro_en" varchar,
  	"how_to_ru" varchar,
  	"how_to_ro" varchar,
  	"how_to_en" varchar,
  	"invite_ru" varchar,
  	"invite_ro" varchar,
  	"invite_en" varchar,
  	"source_round_id" integer,
  	"numbers" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE "jury_members" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"country" varchar,
  	"lang" "enum_jury_members_lang" DEFAULT 'ru',
  	"title" varchar,
  	"note" varchar,
  	"active" boolean DEFAULT true,
  	"deadline_override" timestamp(3) with time zone,
  	"invited_at" timestamp(3) with time zone,
  	"first_opened_at" timestamp(3) with time zone,
  	"last_seen_at" timestamp(3) with time zone,
  	"failed_attempts" numeric DEFAULT 0,
  	"locked_until" timestamp(3) with time zone,
  	"token_hash" varchar,
  	"code_hash" varchar,
  	"access_sealed" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE "jury_ballots" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"round_id" integer NOT NULL,
  	"member_id" integer NOT NULL,
  	"status" "enum_jury_ballots_status" DEFAULT 'draft',
  	"submitted_at" timestamp(3) with time zone,
  	"abstained" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE "jury_marks" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"round_id" integer NOT NULL,
  	"member_id" integer NOT NULL,
  	"application_id" integer NOT NULL,
  	"nomination_key" varchar NOT NULL,
  	"kind" "enum_jury_marks_kind" NOT NULL,
  	"comment" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE "jury_log" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"member_id" integer,
  	"round_id" integer,
  	"action" "enum_jury_log_action" NOT NULL,
  	"application_id" numeric,
  	"ip" varchar,
  	"at" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  ALTER TABLE "award_applications" ADD COLUMN "jury_eligible" boolean DEFAULT true;
  ALTER TABLE "award_applications" ADD COLUMN "jury_desc" varchar;
  ALTER TABLE "award_applications" ADD COLUMN "jury_cover" varchar;
  ALTER TABLE "award_applications" ADD COLUMN "jury_hidden_files" jsonb;
  ALTER TABLE "award_applications" ADD COLUMN "finalist_round_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "jury_rounds_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "jury_members_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "jury_ballots_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "jury_marks_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "jury_log_id" integer;
  ALTER TABLE "jury_rounds_nominations" ADD CONSTRAINT "jury_rounds_nominations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."jury_rounds"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "jury_rounds" ADD CONSTRAINT "jury_rounds_source_round_id_jury_rounds_id_fk" FOREIGN KEY ("source_round_id") REFERENCES "public"."jury_rounds"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "jury_ballots" ADD CONSTRAINT "jury_ballots_round_id_jury_rounds_id_fk" FOREIGN KEY ("round_id") REFERENCES "public"."jury_rounds"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "jury_ballots" ADD CONSTRAINT "jury_ballots_member_id_jury_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."jury_members"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "jury_marks" ADD CONSTRAINT "jury_marks_round_id_jury_rounds_id_fk" FOREIGN KEY ("round_id") REFERENCES "public"."jury_rounds"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "jury_marks" ADD CONSTRAINT "jury_marks_member_id_jury_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."jury_members"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "jury_marks" ADD CONSTRAINT "jury_marks_application_id_award_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."award_applications"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "jury_log" ADD CONSTRAINT "jury_log_member_id_jury_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."jury_members"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "jury_log" ADD CONSTRAINT "jury_log_round_id_jury_rounds_id_fk" FOREIGN KEY ("round_id") REFERENCES "public"."jury_rounds"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "jury_rounds_nominations_order_idx" ON "jury_rounds_nominations" USING btree ("_order");
  CREATE INDEX "jury_rounds_nominations_parent_id_idx" ON "jury_rounds_nominations" USING btree ("_parent_id");
  CREATE INDEX "jury_rounds_source_round_idx" ON "jury_rounds" USING btree ("source_round_id");
  CREATE INDEX "jury_rounds_updated_at_idx" ON "jury_rounds" USING btree ("updated_at");
  CREATE INDEX "jury_rounds_created_at_idx" ON "jury_rounds" USING btree ("created_at");
  CREATE UNIQUE INDEX "jury_members_email_idx" ON "jury_members" USING btree ("email");
  CREATE UNIQUE INDEX "jury_members_token_hash_idx" ON "jury_members" USING btree ("token_hash");
  CREATE INDEX "jury_members_updated_at_idx" ON "jury_members" USING btree ("updated_at");
  CREATE INDEX "jury_members_created_at_idx" ON "jury_members" USING btree ("created_at");
  CREATE INDEX "jury_ballots_round_idx" ON "jury_ballots" USING btree ("round_id");
  CREATE INDEX "jury_ballots_member_idx" ON "jury_ballots" USING btree ("member_id");
  CREATE INDEX "jury_ballots_updated_at_idx" ON "jury_ballots" USING btree ("updated_at");
  CREATE INDEX "jury_ballots_created_at_idx" ON "jury_ballots" USING btree ("created_at");
  CREATE UNIQUE INDEX "round_member_idx" ON "jury_ballots" USING btree ("round_id","member_id");
  CREATE INDEX "jury_marks_round_idx" ON "jury_marks" USING btree ("round_id");
  CREATE INDEX "jury_marks_member_idx" ON "jury_marks" USING btree ("member_id");
  CREATE INDEX "jury_marks_application_idx" ON "jury_marks" USING btree ("application_id");
  CREATE INDEX "jury_marks_nomination_key_idx" ON "jury_marks" USING btree ("nomination_key");
  CREATE INDEX "jury_marks_updated_at_idx" ON "jury_marks" USING btree ("updated_at");
  CREATE INDEX "jury_marks_created_at_idx" ON "jury_marks" USING btree ("created_at");
  CREATE UNIQUE INDEX "round_member_application_idx" ON "jury_marks" USING btree ("round_id","member_id","application_id");
  CREATE INDEX "jury_log_member_idx" ON "jury_log" USING btree ("member_id");
  CREATE INDEX "jury_log_round_idx" ON "jury_log" USING btree ("round_id");
  CREATE INDEX "jury_log_at_idx" ON "jury_log" USING btree ("at");
  CREATE INDEX "jury_log_updated_at_idx" ON "jury_log" USING btree ("updated_at");
  CREATE INDEX "jury_log_created_at_idx" ON "jury_log" USING btree ("created_at");
  ALTER TABLE "award_applications" ADD CONSTRAINT "award_applications_finalist_round_id_jury_rounds_id_fk" FOREIGN KEY ("finalist_round_id") REFERENCES "public"."jury_rounds"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jury_rounds_fk" FOREIGN KEY ("jury_rounds_id") REFERENCES "public"."jury_rounds"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jury_members_fk" FOREIGN KEY ("jury_members_id") REFERENCES "public"."jury_members"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jury_ballots_fk" FOREIGN KEY ("jury_ballots_id") REFERENCES "public"."jury_ballots"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jury_marks_fk" FOREIGN KEY ("jury_marks_id") REFERENCES "public"."jury_marks"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jury_log_fk" FOREIGN KEY ("jury_log_id") REFERENCES "public"."jury_log"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "award_applications_finalist_round_idx" ON "award_applications" USING btree ("finalist_round_id");
  CREATE INDEX "payload_locked_documents_rels_jury_rounds_id_idx" ON "payload_locked_documents_rels" USING btree ("jury_rounds_id");
  CREATE INDEX "payload_locked_documents_rels_jury_members_id_idx" ON "payload_locked_documents_rels" USING btree ("jury_members_id");
  CREATE INDEX "payload_locked_documents_rels_jury_ballots_id_idx" ON "payload_locked_documents_rels" USING btree ("jury_ballots_id");
  CREATE INDEX "payload_locked_documents_rels_jury_marks_id_idx" ON "payload_locked_documents_rels" USING btree ("jury_marks_id");
  CREATE INDEX "payload_locked_documents_rels_jury_log_id_idx" ON "payload_locked_documents_rels" USING btree ("jury_log_id");
  `)
  await db.execute(sql`UPDATE "award_applications" SET "jury_eligible" = (COALESCE("status"::text, 'new') <> 'declined');`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "jury_rounds_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "jury_members_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "jury_ballots_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "jury_marks_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "jury_log_id";
  ALTER TABLE "award_applications" DROP CONSTRAINT IF EXISTS "award_applications_finalist_round_id_jury_rounds_id_fk";
  ALTER TABLE "award_applications" DROP COLUMN IF EXISTS "jury_eligible";
  ALTER TABLE "award_applications" DROP COLUMN IF EXISTS "jury_desc";
  ALTER TABLE "award_applications" DROP COLUMN IF EXISTS "jury_cover";
  ALTER TABLE "award_applications" DROP COLUMN IF EXISTS "jury_hidden_files";
  ALTER TABLE "award_applications" DROP COLUMN IF EXISTS "finalist_round_id";
  DROP TABLE IF EXISTS "jury_log" CASCADE;
  DROP TABLE IF EXISTS "jury_marks" CASCADE;
  DROP TABLE IF EXISTS "jury_ballots" CASCADE;
  DROP TABLE IF EXISTS "jury_members" CASCADE;
  DROP TABLE IF EXISTS "jury_rounds_nominations" CASCADE;
  DROP TABLE IF EXISTS "jury_rounds" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_jury_rounds_status";
  DROP TYPE IF EXISTS "public"."enum_jury_members_lang";
  DROP TYPE IF EXISTS "public"."enum_jury_ballots_status";
  DROP TYPE IF EXISTS "public"."enum_jury_marks_kind";
  DROP TYPE IF EXISTS "public"."enum_jury_log_action";
  `)
}
