CREATE TABLE "login_attempts" (
	"pseudo" text PRIMARY KEY NOT NULL,
	"failed_count" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "members" (
	"id" serial PRIMARY KEY NOT NULL,
	"pseudo" text NOT NULL,
	"display_name" text NOT NULL,
	"pin_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "members_pseudo_unique" UNIQUE("pseudo")
);
--> statement-breakpoint
CREATE TABLE "progress" (
	"member_id" integer NOT NULL,
	"day" smallint NOT NULL,
	"checked_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "progress_member_id_day_pk" PRIMARY KEY("member_id","day")
);
--> statement-breakpoint
CREATE TABLE "push_subscriptions" (
	"id" serial PRIMARY KEY NOT NULL,
	"member_id" integer NOT NULL,
	"endpoint" text NOT NULL,
	"p256dh" text NOT NULL,
	"auth" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "push_subscriptions_endpoint_unique" UNIQUE("endpoint")
);
--> statement-breakpoint
CREATE TABLE "readings" (
	"day" smallint PRIMARY KEY NOT NULL,
	"date" date NOT NULL,
	"passage" text NOT NULL,
	"chapters" smallint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reminder_runs" (
	"day" smallint NOT NULL,
	"moment" text NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reminder_runs_day_moment_pk" PRIMARY KEY("day","moment")
);
--> statement-breakpoint
ALTER TABLE "progress" ADD CONSTRAINT "progress_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "progress" ADD CONSTRAINT "progress_day_readings_day_fk" FOREIGN KEY ("day") REFERENCES "public"."readings"("day") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "push_subscriptions" ADD CONSTRAINT "push_subscriptions_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reminder_runs" ADD CONSTRAINT "reminder_runs_day_readings_day_fk" FOREIGN KEY ("day") REFERENCES "public"."readings"("day") ON DELETE no action ON UPDATE no action;