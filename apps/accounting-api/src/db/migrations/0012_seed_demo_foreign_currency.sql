-- Demo entries in other currencies, so the reports show an account in its own currency next to SEK: euros moved into
-- the EUR account and a Berlin studio paid out of it, and a USD subscription on the SEK company card.
-- Each stores the rate used (the seeded demo rates). Runs once, after the sub-accounts; never touches other users.
-- Posted the agreed way: draft, then lines, then status = 'posted'.
DO $$
DECLARE
  demo_user_id constant uuid := '00000000-0000-4000-8000-000000000001';
  entry jsonb;
  new_entry_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = '6551')
     OR EXISTS (SELECT 1 FROM "ledger"."journal_entries"
                 WHERE "user_id" = demo_user_id AND "description" = 'Moved euros to the EUR account') THEN
    RETURN;
  END IF;

  FOR entry IN SELECT * FROM jsonb_array_elements('[
    {"daysAgo": 40, "description": "Moved euros to the EUR account", "currency": "EUR", "rate": "11.5",
     "debit": "1940", "credit": "1930", "amount": "2000"},
    {"daysAgo": 25, "description": "Studio Nord, Berlin: design work paid from the EUR account", "currency": "EUR",
     "rate": "11.5", "debit": "6551", "credit": "1940", "amount": "650"},
    {"daysAgo": 12, "description": "Notion subscription in USD, on the company card", "currency": "USD", "rate": "10.5",
     "debit": "5420", "credit": "2890", "amount": "48"}
  ]'::jsonb) LOOP
    INSERT INTO "ledger"."journal_entries" ("user_id", "entry_date", "description", "currency_id", "exchange_rate")
    VALUES (
      demo_user_id,
      current_date - (entry->>'daysAgo')::integer,
      entry->>'description',
      (SELECT "id" FROM "ledger"."currencies" WHERE "code" = entry->>'currency'),
      (entry->>'rate')::numeric
    )
    RETURNING "id" INTO new_entry_id;

    INSERT INTO "ledger"."journal_lines" ("entry_id", "line_no", "account_id", "side", "amount")
    SELECT new_entry_id, 1, "id", 'debit'::"ledger"."entry_side", (entry->>'amount')::numeric
      FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = entry->>'debit'
    UNION ALL
    SELECT new_entry_id, 2, "id", 'credit'::"ledger"."entry_side", (entry->>'amount')::numeric
      FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = entry->>'credit';

    UPDATE "ledger"."journal_entries" SET "status" = 'posted', "posted_at" = now() WHERE "id" = new_entry_id;
  END LOOP;
END $$;
