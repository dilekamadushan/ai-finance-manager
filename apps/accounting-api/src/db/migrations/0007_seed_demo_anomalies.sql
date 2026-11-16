-- Two mistakes in the demo data for the anomalies agent to find, dated in the last week:
-- the same groceries entered twice on one day, and the monthly software bill entered with an extra zero.
-- Runs once, after the demo history (it needs the groceries account), and never touches other users.
-- Posted the agreed way: draft, then lines, then status = 'posted'.
DO $$
DECLARE
  demo_user_id constant uuid := '00000000-0000-4000-8000-000000000001';
  sek_id uuid;
  entry jsonb;
  new_entry_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = '7690')
     OR EXISTS (SELECT 1 FROM "ledger"."journal_entries"
                 WHERE "user_id" = demo_user_id AND "description" = 'Design and code tools, extra licences') THEN
    RETURN;
  END IF;

  SELECT "id" INTO sek_id FROM "ledger"."currencies" WHERE "code" = 'SEK';

  FOR entry IN SELECT * FROM jsonb_array_elements('[
    {"daysAgo": 4, "description": "ICA groceries for the office",
     "debit": "7690", "credit": "2890", "amount": "412.50"},
    {"daysAgo": 4, "description": "ICA groceries for the office",
     "debit": "7690", "credit": "2890", "amount": "412.50"},
    {"daysAgo": 6, "description": "Design and code tools, extra licences",
     "debit": "5420", "credit": "2890", "amount": "18500"}
  ]'::jsonb) LOOP
    INSERT INTO "ledger"."journal_entries" ("user_id", "entry_date", "description", "currency_id")
    VALUES (demo_user_id, current_date - (entry->>'daysAgo')::integer, entry->>'description', sek_id)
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
