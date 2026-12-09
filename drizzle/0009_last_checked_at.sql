ALTER TABLE "progress" ADD COLUMN "last_checked_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
-- Les pointages existants : leur dernier pointage connu est le premier.
UPDATE "progress" SET "last_checked_at" = "checked_at";
