-- Demo recurring transactions: rent, tools and groceries start after today (the history has their runs so far); cloud
-- hosting, the design retainer and GitHub start today, so their first drafts are saved at start-up. Demo user only.
DO $$
DECLARE
  demo_user_id constant uuid := '00000000-0000-4000-8000-000000000001';
  sek_id uuid;
  month_start constant date := date_trunc('month', current_date)::date;
  demo_transaction jsonb;
  new_transaction_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = '7690')
     OR EXISTS (SELECT 1 FROM "ledger"."recurring_transactions" WHERE "user_id" = demo_user_id) THEN
    RETURN;
  END IF;

  SELECT "id" INTO sek_id FROM "ledger"."currencies" WHERE "code" = 'SEK';

  FOR demo_transaction IN SELECT * FROM jsonb_array_elements(jsonb_build_array(
    jsonb_build_object('description', 'Office rent', 'frequency', 'monthly',
      'start', (month_start + interval '1 month')::date,
      'debit', '5010', 'credit', '1930', 'amount', '12000'),
    jsonb_build_object('description', 'Design and code tools', 'frequency', 'monthly',
      'start', CASE WHEN month_start + 4 > current_date THEN month_start + 4
                    ELSE (month_start + interval '1 month')::date + 4 END,
      'debit', '5420', 'credit', '2890', 'amount', '1850'),
    jsonb_build_object('description', 'Office groceries and coffee', 'frequency', 'weekly',
      'start', current_date + (8 - extract(isodow FROM current_date)::integer),
      'debit', '7690', 'credit', '2890', 'amount', '412.50'),
    jsonb_build_object('description', 'Cloud hosting', 'frequency', 'monthly', 'start', current_date,
      'debit', '5420', 'credit', '2890', 'amount', '2400'),
    jsonb_build_object('description', 'Design contractor retainer', 'frequency', 'monthly', 'start', current_date,
      'debit', '6551', 'credit', '2440', 'amount', '8000'),
    jsonb_build_object('description', 'GitHub and CI', 'frequency', 'monthly', 'start', current_date,
      'debit', '5422', 'credit', '2890', 'amount', '450')
  ))
  LOOP
    INSERT INTO "ledger"."recurring_transactions"
      ("user_id", "description", "currency_id", "frequency", "start_date", "next_run_date")
    VALUES (demo_user_id, demo_transaction->>'description', sek_id, (demo_transaction->>'frequency')::"ledger"."recurring_frequency",
            (demo_transaction->>'start')::date, (demo_transaction->>'start')::date)
    RETURNING "id" INTO new_transaction_id;

    INSERT INTO "ledger"."recurring_transaction_lines" ("recurring_transaction_id", "line_no", "account_id", "side", "amount")
    SELECT new_transaction_id, line.line_no, account."id", line.side::"ledger"."entry_side", (demo_transaction->>'amount')::numeric
      FROM (VALUES (1, demo_transaction->>'debit', 'debit'), (2, demo_transaction->>'credit', 'credit')) AS line (line_no, code, side)
      JOIN "ledger"."accounts" AS account ON account."user_id" = demo_user_id AND account."code" = line.code;
  END LOOP;
END $$;
