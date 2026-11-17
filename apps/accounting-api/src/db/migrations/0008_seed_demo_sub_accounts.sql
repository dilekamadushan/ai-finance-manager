-- Sub-accounts for the demo user, so the chart of accounts shows a tree: savings under the business account,
-- tools under software and contractors by kind. Runs once, after the demo books, and never touches other users.
DO $$
DECLARE
  demo_user_id constant uuid := '00000000-0000-4000-8000-000000000001';
  sek_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = '6550')
     OR EXISTS (SELECT 1 FROM "ledger"."accounts" WHERE "user_id" = demo_user_id AND "code" = '6551') THEN
    RETURN;
  END IF;

  SELECT "id" INTO sek_id FROM "ledger"."currencies" WHERE "code" = 'SEK';

  INSERT INTO "ledger"."accounts" ("user_id", "code", "name", "type", "parent_id", "currency_id")
  SELECT demo_user_id, sub_account.code, sub_account.name, parent.type, parent.id, sek_id
    FROM (VALUES
      ('1931', 'Savings account', '1930'),
      ('1932', 'Tax reserve', '1930'),
      ('5421', 'Design tools', '5420'),
      ('5422', 'Development tools', '5420'),
      ('6551', 'Design contractors', '6550'),
      ('6552', 'Development contractors', '6550')
    ) AS sub_account (code, name, parent_code)
    JOIN "ledger"."accounts" AS parent
      ON parent."user_id" = demo_user_id AND parent."code" = sub_account.parent_code;
END $$;
