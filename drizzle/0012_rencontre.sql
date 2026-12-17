CREATE TABLE "meeting_registrations" (
	"member_id" integer PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"full_name" text,
	"phone" text,
	"highlight" text,
	"testimony" boolean,
	"testimony_text" text,
	"prayer" text,
	"help" jsonb,
	"present_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meeting_settings" (
	"id" smallint PRIMARY KEY NOT NULL,
	"status" text DEFAULT 'attente' NOT NULL,
	"date" date NOT NULL,
	"time" text NOT NULL,
	"place" text NOT NULL,
	"place_details" text,
	"invitation_fr" text NOT NULL,
	"invitation_en" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "meeting_registrations" ADD CONSTRAINT "meeting_registrations_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;