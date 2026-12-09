CREATE TABLE "formation_progress" (
	"member_id" integer NOT NULL,
	"formation" smallint NOT NULL,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "formation_progress_member_id_formation_pk" PRIMARY KEY("member_id","formation")
);
--> statement-breakpoint
ALTER TABLE "formation_progress" ADD CONSTRAINT "formation_progress_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;