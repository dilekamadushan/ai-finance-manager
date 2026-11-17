-- Demo exchange rates into SEK, the demo user's base currency: a recurring transaction in another currency takes the
-- rate in effect on its run date (the latest effective date on or before it). Shared reference data, like currencies.
INSERT INTO "ledger"."exchange_rates" ("from_currency_id", "to_currency_id", "rate", "effective_date")
SELECT source."id", sek."id", demo_rate.rate, DATE '2020-01-01'
  FROM (VALUES ('USD', 10.50), ('EUR', 11.50), ('GBP', 13.50)) AS demo_rate (code, rate)
  JOIN "ledger"."currencies" AS source ON source."code" = demo_rate.code
  JOIN "ledger"."currencies" AS sek ON sek."code" = 'SEK'
ON CONFLICT ("from_currency_id", "to_currency_id", "effective_date") DO NOTHING;
