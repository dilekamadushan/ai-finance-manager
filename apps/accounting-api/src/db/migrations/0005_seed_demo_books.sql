-- Demo books for the demo user: a BAS-style chart of accounts and a few weeks of entries, dated relative to today.
-- Skipped once the demo user has any account, so it never touches real data. Entries post the agreed way:
-- draft, then lines, then status = 'posted', so both ledger triggers check them.
DO $$
DECLARE
  demo_user_id constant uuid := '00000000-0000-4000-8000-000000000001';
  sek_id uuid;
  eur_id uuid;
  entry jsonb;
  new_entry_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "ledger"."users" WHERE "id" = demo_user_id)
     OR EXISTS (SELECT 1 FROM "ledger"."accounts" WHERE "user_id" = demo_user_id) THEN
    RETURN;
  END IF;

  SELECT "id" INTO sek_id FROM "ledger"."currencies" WHERE "code" = 'SEK';
  SELECT "id" INTO eur_id FROM "ledger"."currencies" WHERE "code" = 'EUR';

  INSERT INTO "ledger"."accounts" ("user_id", "code", "name", "type", "currency_id") VALUES
    (demo_user_id, '1510', 'Accounts receivable', 'asset', sek_id),
    (demo_user_id, '1930', 'Business account', 'asset', sek_id),
    (demo_user_id, '1940', 'EUR account', 'asset', eur_id),
    (demo_user_id, '2081', 'Share capital', 'equity', sek_id),
    (demo_user_id, '2440', 'Accounts payable', 'liability', sek_id),
    (demo_user_id, '2890', 'Company card', 'liability', sek_id),
    (demo_user_id, '3001', 'Sales', 'revenue', sek_id),
    (demo_user_id, '3041', 'Consulting services', 'revenue', sek_id),
    (demo_user_id, '5010', 'Office rent', 'expense', sek_id),
    (demo_user_id, '5410', 'Office supplies', 'expense', sek_id),
    (demo_user_id, '5420', 'Software subscriptions', 'expense', sek_id),
    (demo_user_id, '5910', 'Advertising', 'expense', sek_id),
    (demo_user_id, '6550', 'Contractors', 'expense', sek_id),
    (demo_user_id, '7010', 'Salaries', 'expense', sek_id);

  FOR entry IN SELECT * FROM jsonb_array_elements('[
    {"daysAgo": 40, "description": "Owner investment", "post": true,
     "lines": [{"account": "1930", "side": "debit", "amount": "100000"}, {"account": "2081", "side": "credit", "amount": "100000"}]},
    {"daysAgo": 30, "description": "Invoice 1001, consulting for Nordlys AB", "post": true,
     "lines": [{"account": "1510", "side": "debit", "amount": "45000"}, {"account": "3041", "side": "credit", "amount": "45000"}]},
    {"daysAgo": 20, "description": "Nordlys AB paid invoice 1001", "post": true,
     "lines": [{"account": "1930", "side": "debit", "amount": "45000"}, {"account": "1510", "side": "credit", "amount": "45000"}]},
    {"daysAgo": 15, "description": "Design and code tools, company card", "post": true,
     "lines": [{"account": "5420", "side": "debit", "amount": "1850"}, {"account": "2890", "side": "credit", "amount": "1850"}]},
    {"daysAgo": 13, "description": "October salaries", "post": true,
     "lines": [{"account": "7010", "side": "debit", "amount": "38000"}, {"account": "1930", "side": "credit", "amount": "38000"}]},
    {"daysAgo": 12, "description": "Office rent, November", "post": true,
     "lines": [{"account": "5010", "side": "debit", "amount": "12000"}, {"account": "1930", "side": "credit", "amount": "12000"}]},
    {"daysAgo": 9, "description": "Printer paper and notebooks", "post": true,
     "lines": [{"account": "5410", "side": "debit", "amount": "640"}, {"account": "1930", "side": "credit", "amount": "640"}]},
    {"daysAgo": 8, "description": "Freelance developer invoice", "post": true,
     "lines": [{"account": "6550", "side": "debit", "amount": "15000"}, {"account": "2440", "side": "credit", "amount": "15000"}]},
    {"daysAgo": 5, "description": "Paid company card balance", "post": true,
     "lines": [{"account": "2890", "side": "debit", "amount": "1850"}, {"account": "1930", "side": "credit", "amount": "1850"}]},
    {"daysAgo": 3, "description": "Web shop sales, week 45", "post": true,
     "lines": [{"account": "1930", "side": "debit", "amount": "8750"}, {"account": "3001", "side": "credit", "amount": "8750"}]},
    {"daysAgo": 1, "description": "Ad campaign, waiting for the invoice", "post": false,
     "lines": [{"account": "5910", "side": "debit", "amount": "4200"}, {"account": "2440", "side": "credit", "amount": "4200"}]}
  ]'::jsonb) LOOP
    INSERT INTO "ledger"."journal_entries" ("user_id", "entry_date", "description", "currency_id")
    VALUES (demo_user_id, current_date - (entry->>'daysAgo')::integer, entry->>'description', sek_id)
    RETURNING "id" INTO new_entry_id;

    INSERT INTO "ledger"."journal_lines" ("entry_id", "line_no", "account_id", "side", "amount")
    SELECT new_entry_id, line.position, account."id", (line.value->>'side')::"ledger"."entry_side", (line.value->>'amount')::numeric
      FROM jsonb_array_elements(entry->'lines') WITH ORDINALITY AS line(value, position)
      JOIN "ledger"."accounts" AS account
        ON account."user_id" = demo_user_id AND account."code" = line.value->>'account';

    IF (entry->>'post')::boolean THEN
      UPDATE "ledger"."journal_entries" SET "status" = 'posted', "posted_at" = now() WHERE "id" = new_entry_id;
    END IF;
  END LOOP;
END $$;
