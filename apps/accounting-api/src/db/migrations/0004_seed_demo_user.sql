-- The demo user; its fixed id is the `sub` of DEMO_AUTH_TOKEN in @spiich/shared. Base currency SEK.
INSERT INTO "ledger"."users" ("id", "email", "name", "base_currency_id")
SELECT '00000000-0000-4000-8000-000000000001', 'demo@tally.local', 'Demo Owner', "id"
FROM "ledger"."currencies" WHERE "code" = 'SEK'
ON CONFLICT DO NOTHING;
