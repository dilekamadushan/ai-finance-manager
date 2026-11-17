-- Drizzle runs all pending migrations in one transaction, so the seeds' deferred "entry balances" checks may still be
-- pending; Postgres can't alter journal_entries until they've run, so run them now.
SET CONSTRAINTS ALL IMMEDIATE;--> statement-breakpoint
CREATE TYPE "ledger"."recurring_frequency" AS ENUM('weekly', 'monthly', 'yearly');--> statement-breakpoint
CREATE TABLE "ledger"."recurring_transaction_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"recurring_transaction_id" uuid NOT NULL,
	"line_no" smallint NOT NULL,
	"account_id" uuid NOT NULL,
	"side" "ledger"."entry_side" NOT NULL,
	"amount" numeric(19, 4) NOT NULL,
	"memo" text,
	CONSTRAINT "recurring_transaction_lines_line_unique" UNIQUE("recurring_transaction_id","line_no"),
	CONSTRAINT "recurring_transaction_lines_amount_positive" CHECK ("ledger"."recurring_transaction_lines"."amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "ledger"."recurring_transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"description" text NOT NULL,
	"currency_id" uuid NOT NULL,
	"frequency" "ledger"."recurring_frequency" NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date,
	"next_run_date" date,
	"paused_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "recurring_transactions_description_not_blank" CHECK (length(trim("ledger"."recurring_transactions"."description")) > 0),
	CONSTRAINT "recurring_transactions_end_after_start" CHECK ("ledger"."recurring_transactions"."end_date" IS NULL OR "ledger"."recurring_transactions"."end_date" >= "ledger"."recurring_transactions"."start_date")
);
--> statement-breakpoint
ALTER TABLE "ledger"."journal_entries" ADD COLUMN "recurring_transaction_id" uuid;--> statement-breakpoint
ALTER TABLE "ledger"."recurring_transaction_lines" ADD CONSTRAINT "recurring_transaction_lines_transaction_fk" FOREIGN KEY ("recurring_transaction_id") REFERENCES "ledger"."recurring_transactions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."recurring_transaction_lines" ADD CONSTRAINT "recurring_transaction_lines_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "ledger"."accounts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."recurring_transactions" ADD CONSTRAINT "recurring_transactions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "ledger"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."recurring_transactions" ADD CONSTRAINT "recurring_transactions_currency_id_currencies_id_fk" FOREIGN KEY ("currency_id") REFERENCES "ledger"."currencies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "recurring_transactions_next_run_index" ON "ledger"."recurring_transactions" USING btree ("next_run_date");--> statement-breakpoint
ALTER TABLE "ledger"."journal_entries" ADD CONSTRAINT "journal_entries_recurring_transaction_fk" FOREIGN KEY ("recurring_transaction_id") REFERENCES "ledger"."recurring_transactions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."journal_entries" ADD CONSTRAINT "journal_entries_recurring_run_unique" UNIQUE("recurring_transaction_id","entry_date");