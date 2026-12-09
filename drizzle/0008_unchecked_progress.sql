CREATE TABLE "unchecked_progress" (
	"member_id" integer NOT NULL,
	"day" smallint NOT NULL,
	"checked_at" timestamp with time zone NOT NULL,
	CONSTRAINT "unchecked_progress_member_id_day_pk" PRIMARY KEY("member_id","day")
);
--> statement-breakpoint
ALTER TABLE "unchecked_progress" ADD CONSTRAINT "unchecked_progress_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unchecked_progress" ADD CONSTRAINT "unchecked_progress_day_readings_day_fk" FOREIGN KEY ("day") REFERENCES "public"."readings"("day") ON DELETE no action ON UPDATE no action;