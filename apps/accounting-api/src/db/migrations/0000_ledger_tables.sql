CREATE SCHEMA "ledger";
--> statement-breakpoint
CREATE TYPE "ledger"."account_type" AS ENUM('asset', 'liability', 'equity', 'revenue', 'expense');--> statement-breakpoint
CREATE TYPE "ledger"."entry_side" AS ENUM('debit', 'credit');--> statement-breakpoint
CREATE TYPE "ledger"."entry_status" AS ENUM('draft', 'posted');--> statement-breakpoint
CREATE TABLE "ledger"."accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"code" varchar(10) NOT NULL,
	"name" text NOT NULL,
	"type" "ledger"."account_type" NOT NULL,
	"parent_id" uuid,
	"currency_id" uuid NOT NULL,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "accounts_code_format" CHECK ("ledger"."accounts"."code" ~ '^[0-9]{3,10}$'),
	CONSTRAINT "accounts_parent_not_self" CHECK ("ledger"."accounts"."parent_id" <> "ledger"."accounts"."id")
);
--> statement-breakpoint
CREATE TABLE "ledger"."currencies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" char(3) NOT NULL,
	"name" text NOT NULL,
	"minor_units" smallint DEFAULT 2 NOT NULL,
	CONSTRAINT "currencies_code_unique" UNIQUE("code"),
	CONSTRAINT "currencies_code_format" CHECK ("ledger"."currencies"."code" ~ '^[A-Z]{3}$'),
	CONSTRAINT "currencies_minor_units_range" CHECK ("ledger"."currencies"."minor_units" BETWEEN 0 AND 4)
);
--> statement-breakpoint
CREATE TABLE "ledger"."exchange_rates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"from_currency_id" uuid NOT NULL,
	"to_currency_id" uuid NOT NULL,
	"rate" numeric(18, 8) NOT NULL,
	"effective_date" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exchange_rates_pair_date_unique" UNIQUE("from_currency_id","to_currency_id","effective_date"),
	CONSTRAINT "exchange_rates_rate_positive" CHECK ("ledger"."exchange_rates"."rate" > 0),
	CONSTRAINT "exchange_rates_different_currencies" CHECK ("ledger"."exchange_rates"."from_currency_id" <> "ledger"."exchange_rates"."to_currency_id")
);
--> statement-breakpoint
CREATE TABLE "ledger"."journal_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"number" bigint GENERATED ALWAYS AS IDENTITY (sequence name "ledger"."journal_entries_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1001 CACHE 1),
	"entry_date" date NOT NULL,
	"description" text NOT NULL,
	"status" "ledger"."entry_status" DEFAULT 'draft' NOT NULL,
	"currency_id" uuid NOT NULL,
	"exchange_rate" numeric(18, 8) DEFAULT '1' NOT NULL,
	"reverses_id" uuid,
	"posted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "journal_entries_user_number_unique" UNIQUE("user_id","number"),
	CONSTRAINT "journal_entries_reverses_id_unique" UNIQUE("reverses_id"),
	CONSTRAINT "journal_entries_description_not_blank" CHECK (length(trim("ledger"."journal_entries"."description")) > 0),
	CONSTRAINT "journal_entries_rate_positive" CHECK ("ledger"."journal_entries"."exchange_rate" > 0),
	CONSTRAINT "journal_entries_reverses_not_self" CHECK ("ledger"."journal_entries"."reverses_id" <> "ledger"."journal_entries"."id"),
	CONSTRAINT "journal_entries_posted_at_matches_status" CHECK (("ledger"."journal_entries"."status" = 'posted') = ("ledger"."journal_entries"."posted_at" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "ledger"."journal_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entry_id" uuid NOT NULL,
	"line_no" smallint NOT NULL,
	"account_id" uuid NOT NULL,
	"side" "ledger"."entry_side" NOT NULL,
	"amount" numeric(19, 4) NOT NULL,
	"memo" text,
	CONSTRAINT "journal_lines_entry_line_unique" UNIQUE("entry_id","line_no"),
	CONSTRAINT "journal_lines_amount_positive" CHECK ("ledger"."journal_lines"."amount" > 0),
	CONSTRAINT "journal_lines_line_no_positive" CHECK ("ledger"."journal_lines"."line_no" > 0)
);
--> statement-breakpoint
CREATE TABLE "ledger"."users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"base_currency_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ledger"."accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "ledger"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."accounts" ADD CONSTRAINT "accounts_parent_id_accounts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "ledger"."accounts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."accounts" ADD CONSTRAINT "accounts_currency_id_currencies_id_fk" FOREIGN KEY ("currency_id") REFERENCES "ledger"."currencies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."exchange_rates" ADD CONSTRAINT "exchange_rates_from_currency_id_currencies_id_fk" FOREIGN KEY ("from_currency_id") REFERENCES "ledger"."currencies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."exchange_rates" ADD CONSTRAINT "exchange_rates_to_currency_id_currencies_id_fk" FOREIGN KEY ("to_currency_id") REFERENCES "ledger"."currencies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."journal_entries" ADD CONSTRAINT "journal_entries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "ledger"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."journal_entries" ADD CONSTRAINT "journal_entries_currency_id_currencies_id_fk" FOREIGN KEY ("currency_id") REFERENCES "ledger"."currencies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."journal_entries" ADD CONSTRAINT "journal_entries_reverses_id_journal_entries_id_fk" FOREIGN KEY ("reverses_id") REFERENCES "ledger"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."journal_lines" ADD CONSTRAINT "journal_lines_entry_id_journal_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "ledger"."journal_entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."journal_lines" ADD CONSTRAINT "journal_lines_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "ledger"."accounts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger"."users" ADD CONSTRAINT "users_base_currency_id_currencies_id_fk" FOREIGN KEY ("base_currency_id") REFERENCES "ledger"."currencies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "accounts_user_code_unique" ON "ledger"."accounts" USING btree ("user_id","code");--> statement-breakpoint
CREATE UNIQUE INDEX "accounts_user_name_unique" ON "ledger"."accounts" USING btree ("user_id",lower("name"));--> statement-breakpoint
CREATE INDEX "accounts_parent_id_index" ON "ledger"."accounts" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "journal_entries_user_date_index" ON "ledger"."journal_entries" USING btree ("user_id","entry_date");--> statement-breakpoint
CREATE INDEX "journal_lines_account_id_index" ON "ledger"."journal_lines" USING btree ("account_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_unique" ON "ledger"."users" USING btree (lower("email"));