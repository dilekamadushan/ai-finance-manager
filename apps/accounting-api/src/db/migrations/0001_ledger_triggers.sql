-- The two ledger invariants enforced in Postgres. Every other rule lives in accounting-api.
-- Posting flow: insert the entry as a draft, insert its lines, then set status = 'posted' in the same transaction.

-- 1. A posted entry has at least two lines and its debits equal its credits. Deferred to COMMIT.
CREATE FUNCTION "ledger"."check_entry_balanced"() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  target_entry_id uuid;
  target_status "ledger"."entry_status";
  line_count integer;
  debit_total numeric;
  credit_total numeric;
BEGIN
  IF TG_TABLE_NAME = 'journal_entries' THEN
    target_entry_id := NEW.id;
  ELSIF TG_OP = 'DELETE' THEN
    target_entry_id := OLD.entry_id;
  ELSE
    target_entry_id := NEW.entry_id;
  END IF;

  SELECT status INTO target_status FROM "ledger"."journal_entries" WHERE id = target_entry_id;
  IF target_status IS DISTINCT FROM 'posted' THEN
    RETURN NULL;
  END IF;

  SELECT count(*),
         coalesce(sum(amount) FILTER (WHERE side = 'debit'), 0),
         coalesce(sum(amount) FILTER (WHERE side = 'credit'), 0)
    INTO line_count, debit_total, credit_total
    FROM "ledger"."journal_lines"
   WHERE entry_id = target_entry_id;

  IF line_count < 2 THEN
    RAISE EXCEPTION 'Posted journal entry % needs at least two lines', target_entry_id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'journal_entry_balanced';
  END IF;
  IF debit_total <> credit_total THEN
    RAISE EXCEPTION 'Journal entry % is not balanced: debits %, credits %', target_entry_id, debit_total, credit_total
      USING ERRCODE = 'check_violation', CONSTRAINT = 'journal_entry_balanced';
  END IF;
  RETURN NULL;
END;
$$;
--> statement-breakpoint
CREATE CONSTRAINT TRIGGER "journal_entries_balanced"
  AFTER INSERT OR UPDATE ON "ledger"."journal_entries"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION "ledger"."check_entry_balanced"();
--> statement-breakpoint
CREATE CONSTRAINT TRIGGER "journal_lines_balanced"
  AFTER INSERT OR UPDATE OR DELETE ON "ledger"."journal_lines"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION "ledger"."check_entry_balanced"();
--> statement-breakpoint

-- 2. A posted entry and its lines are read-only. The only allowed change is draft -> posted.
CREATE FUNCTION "ledger"."block_posted_entry_changes"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status = 'posted' THEN
    RAISE EXCEPTION 'Journal entry % is posted and cannot be changed; reverse it instead', OLD.number
      USING ERRCODE = 'check_violation', CONSTRAINT = 'journal_entry_immutable';
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "journal_entries_immutable"
  BEFORE UPDATE OR DELETE ON "ledger"."journal_entries"
  FOR EACH ROW EXECUTE FUNCTION "ledger"."block_posted_entry_changes"();
--> statement-breakpoint
CREATE FUNCTION "ledger"."block_posted_line_changes"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE')
     AND EXISTS (SELECT 1 FROM "ledger"."journal_entries" WHERE id = OLD.entry_id AND status = 'posted') THEN
    RAISE EXCEPTION 'Lines of posted journal entry % cannot be changed', OLD.entry_id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'journal_entry_immutable';
  END IF;
  IF TG_OP IN ('INSERT', 'UPDATE')
     AND EXISTS (SELECT 1 FROM "ledger"."journal_entries" WHERE id = NEW.entry_id AND status = 'posted') THEN
    RAISE EXCEPTION 'Lines cannot be added to posted journal entry %', NEW.entry_id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'journal_entry_immutable';
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "journal_lines_immutable"
  BEFORE INSERT OR UPDATE OR DELETE ON "ledger"."journal_lines"
  FOR EACH ROW EXECUTE FUNCTION "ledger"."block_posted_line_changes"();
