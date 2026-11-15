-- Demo history for the demo user: six months of recurring entries up to today (rent monthly, groceries weekly, …).
-- Runs once, after the demo books, and only while the groceries account doesn't exist. An entry is skipped when the
-- books already hold a line on its key account and side within its window days, so it never doubles one from 0005.
DO $$
DECLARE
  demo_user_id constant uuid := '00000000-0000-4000-8000-000000000001';
  history_start constant date := (date_trunc('month', current_date) - interval '6 months')::date;
  first_monday constant date := history_start + (8 - extract(isodow FROM history_start)::integer) % 7;
  first_friday constant date := history_start + (12 - extract(isodow FROM history_start)::integer) % 7;
  sek_id uuid;
  candidate record;
  new_entry_id uuid;
  card_balance numeric;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = '1930')
     OR EXISTS (SELECT 1 FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = '7690') THEN
    RETURN;
  END IF;

  SELECT "id" INTO sek_id FROM "ledger"."currencies" WHERE "code" = 'SEK';

  INSERT INTO "ledger"."accounts" ("user_id", "code", "name", "type", "currency_id")
  VALUES (demo_user_id, '7690', 'Office groceries and coffee', 'expense', sek_id);

  FOR candidate IN
    SELECT * FROM (
      SELECT history_start AS entry_date, 'Share capital paid in' AS description,
             '1930' AS debit_account, '2081' AS credit_account, 150000::numeric AS amount, 'credit' AS key_side, 0 AS window_days
      UNION ALL
      SELECT month::date, 'Office rent, ' || to_char(month, 'FMMonth'), '5010', '1930', 12000, 'debit', 15
        FROM generate_series(history_start, current_date, interval '1 month') AS month
      UNION ALL
      SELECT month::date + 4, 'Design and code tools, ' || to_char(month, 'FMMonth'), '5420', '2890', 1850, 'debit', 15
        FROM generate_series(history_start, current_date, interval '1 month') AS month
      UNION ALL
      SELECT month::date + 9, 'Consulting invoice to Nordlys AB, ' || to_char(month, 'FMMonth'), '1510', '3041', 45000, 'credit', 15
        FROM generate_series(history_start, current_date, interval '1 month') AS month
      UNION ALL
      SELECT month::date + 19, 'Nordlys AB paid the ' || to_char(month, 'FMMonth') || ' invoice', '1930', '1510', 45000, 'credit', 15
        FROM generate_series(history_start, current_date, interval '1 month') AS month
      UNION ALL
      SELECT month::date + 14, 'Freelance developer invoice, ' || to_char(month, 'FMMonth'), '6550', '2440', 15000, 'debit', 15
        FROM generate_series(history_start, current_date, interval '1 month') AS month
      UNION ALL
      SELECT month::date + 28, 'Paid freelance developer, ' || to_char(month, 'FMMonth'), '2440', '1930', 15000, 'debit', 15
        FROM generate_series(history_start, current_date, interval '1 month') AS month
      UNION ALL
      SELECT month::date + 24, 'Salaries, ' || to_char(month, 'FMMonth'), '7010', '1930', 38000, 'debit', 15
        FROM generate_series(history_start, current_date, interval '1 month') AS month
      UNION ALL
      SELECT week::date, 'Office groceries and coffee, week ' || to_char(week, 'IW'), '7690', '2890',
             320 + (extract(week FROM week)::integer * 37) % 260, 'debit', 0
        FROM generate_series(first_monday, current_date, interval '1 week') AS week
      UNION ALL
      SELECT week::date, 'Web shop sales, week ' || to_char(week, 'IW'), '1930', '3001',
             6000 + (extract(week FROM week)::integer * 1373) % 5000, 'credit', 3
        FROM generate_series(first_friday, current_date, interval '1 week') AS week
    ) AS candidates
    WHERE candidates.entry_date <= current_date
      AND NOT EXISTS (
        SELECT 1
          FROM "ledger"."journal_lines" AS line
          JOIN "ledger"."journal_entries" AS existing ON existing."id" = line."entry_id"
          JOIN "ledger"."accounts" AS account ON account."id" = line."account_id"
         WHERE existing."user_id" = demo_user_id
           AND account."code" = CASE candidates.key_side WHEN 'debit' THEN candidates.debit_account ELSE candidates.credit_account END
           AND line."side" = candidates.key_side::"ledger"."entry_side"
           AND abs(existing."entry_date" - candidates.entry_date) < candidates.window_days
      )
    ORDER BY candidates.entry_date
  LOOP
    INSERT INTO "ledger"."journal_entries" ("user_id", "entry_date", "description", "currency_id")
    VALUES (demo_user_id, candidate.entry_date, candidate.description, sek_id)
    RETURNING "id" INTO new_entry_id;

    INSERT INTO "ledger"."journal_lines" ("entry_id", "line_no", "account_id", "side", "amount")
    SELECT new_entry_id, 1, "id", 'debit'::"ledger"."entry_side", candidate.amount
      FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = candidate.debit_account
    UNION ALL
    SELECT new_entry_id, 2, "id", 'credit'::"ledger"."entry_side", candidate.amount
      FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = candidate.credit_account;

    UPDATE "ledger"."journal_entries" SET "status" = 'posted', "posted_at" = now() WHERE "id" = new_entry_id;
  END LOOP;

  -- The company card is paid off on the 28th with whatever it owes by then.
  FOR candidate IN
    SELECT month::date + 27 AS entry_date
      FROM generate_series(history_start, current_date, interval '1 month') AS month
     WHERE month::date + 27 <= current_date
       AND NOT EXISTS (
         SELECT 1
           FROM "ledger"."journal_lines" AS line
           JOIN "ledger"."journal_entries" AS existing ON existing."id" = line."entry_id"
           JOIN "ledger"."accounts" AS account ON account."id" = line."account_id"
          WHERE existing."user_id" = demo_user_id AND account."code" = '2890' AND line."side" = 'debit'
            AND abs(existing."entry_date" - (month::date + 27)) < 10
       )
     ORDER BY 1
  LOOP
    SELECT coalesce(sum(CASE line."side" WHEN 'credit' THEN line."amount" ELSE -line."amount" END), 0)
      INTO card_balance
      FROM "ledger"."journal_lines" AS line
      JOIN "ledger"."journal_entries" AS existing ON existing."id" = line."entry_id"
      JOIN "ledger"."accounts" AS account ON account."id" = line."account_id"
     WHERE existing."user_id" = demo_user_id AND existing."status" = 'posted' AND account."code" = '2890'
       AND existing."entry_date" <= candidate.entry_date;

    CONTINUE WHEN card_balance <= 0;

    INSERT INTO "ledger"."journal_entries" ("user_id", "entry_date", "description", "currency_id")
    VALUES (demo_user_id, candidate.entry_date, 'Paid company card balance', sek_id)
    RETURNING "id" INTO new_entry_id;

    INSERT INTO "ledger"."journal_lines" ("entry_id", "line_no", "account_id", "side", "amount")
    SELECT new_entry_id, 1, "id", 'debit'::"ledger"."entry_side", card_balance
      FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = '2890'
    UNION ALL
    SELECT new_entry_id, 2, "id", 'credit'::"ledger"."entry_side", card_balance
      FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = '1930';

    UPDATE "ledger"."journal_entries" SET "status" = 'posted', "posted_at" = now() WHERE "id" = new_entry_id;
  END LOOP;
END $$;
