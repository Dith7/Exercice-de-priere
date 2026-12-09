CREATE TABLE "verse_marks" (
	"member_id" integer NOT NULL,
	"book" text NOT NULL,
	"chapter" smallint NOT NULL,
	"verse" smallint NOT NULL,
	"color" text,
	"favorite" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "verse_marks_member_id_book_chapter_verse_pk" PRIMARY KEY("member_id","book","chapter","verse")
);
--> statement-breakpoint
ALTER TABLE "verse_marks" ADD CONSTRAINT "verse_marks_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;