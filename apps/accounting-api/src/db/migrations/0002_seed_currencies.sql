-- Reference currencies. SEK is the default base currency for new users (set by accounting-api).
INSERT INTO "ledger"."currencies" ("code", "name", "minor_units") VALUES
  ('SEK', 'Swedish krona', 2),
  ('EUR', 'Euro', 2),
  ('USD', 'US dollar', 2),
  ('GBP', 'Pound sterling', 2)
ON CONFLICT ("code") DO NOTHING;
