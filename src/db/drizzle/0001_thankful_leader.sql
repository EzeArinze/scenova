CREATE TABLE "scene_rewrite" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "scene" ADD COLUMN "title" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "scene" ADD COLUMN "caption" text DEFAULT '' NOT NULL;--> statement-breakpoint
CREATE INDEX "scene_rewrite_user_created_idx" ON "scene_rewrite" USING btree ("user_id","created_at");