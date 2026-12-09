CREATE TABLE "survey_participants" (
	"member_id" integer NOT NULL,
	"survey" text NOT NULL,
	CONSTRAINT "survey_participants_survey_member_id_pk" PRIMARY KEY("survey","member_id")
);
--> statement-breakpoint
CREATE TABLE "survey_responses" (
	"id" text PRIMARY KEY NOT NULL,
	"survey" text NOT NULL,
	"answers" jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "survey_participants" ADD CONSTRAINT "survey_participants_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;