CREATE TYPE "public"."verification_status" AS ENUM('unbacked', 'unchecked');--> statement-breakpoint
CREATE TABLE "answer_verifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"conversation_id" uuid NOT NULL,
	"message_id" text NOT NULL,
	"status" "verification_status" NOT NULL,
	"claims" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "answer_verifications_message_unique" UNIQUE("message_id")
);
--> statement-breakpoint
CREATE INDEX "answer_verifications_conversation_index" ON "answer_verifications" USING btree ("user_id","conversation_id");