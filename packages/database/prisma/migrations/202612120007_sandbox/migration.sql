CREATE TYPE payment_currency AS ENUM ('CLP','USD');
CREATE TYPE ledger_account_code AS ENUM ('CLEARING','CREATOR_PAYABLE','PLATFORM_REVENUE');

CREATE TABLE post_prices (
  post_id uuid PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE,
  currency payment_currency NOT NULL,
  amount_minor bigint NOT NULL CHECK (amount_minor BETWEEN 1 AND 1000000000)
);
CREATE TABLE purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid REFERENCES users(id) ON DELETE SET NULL,
  post_id uuid REFERENCES posts(id) ON DELETE SET NULL,
  currency payment_currency NOT NULL,
  amount_minor bigint NOT NULL CHECK (amount_minor BETWEEN 1 AND 1000000000),
  provider text NOT NULL CHECK (provider='SANDBOX'),
  provider_reference text NOT NULL UNIQUE,
  captured_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (buyer_id,post_id)
);
CREATE INDEX purchases_post_idx ON purchases(post_id);

CREATE TABLE ledger_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id uuid NOT NULL UNIQUE REFERENCES purchases(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE ledger_lines (
  entry_id uuid NOT NULL REFERENCES ledger_entries(id) ON DELETE RESTRICT,
  account ledger_account_code NOT NULL,
  amount_minor bigint NOT NULL CHECK (amount_minor<>0 AND amount_minor BETWEEN -1000000000 AND 1000000000),
  PRIMARY KEY (entry_id,account)
);

CREATE FUNCTION assert_sandbox_journal_balanced() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  target_id uuid;
  total numeric;
  clearing bigint;
  expected bigint;
  posting_count bigint;
BEGIN
  IF TG_TABLE_NAME='ledger_entries' THEN target_id:=NEW.id;
  ELSE target_id:=NEW.entry_id;
  END IF;
  SELECT count(*),coalesce(sum(amount_minor),0),max(amount_minor) FILTER (WHERE account='CLEARING')
    INTO posting_count,total,clearing FROM ledger_lines WHERE entry_id=target_id;
  SELECT p.amount_minor INTO expected FROM purchases p JOIN ledger_entries e ON e.purchase_id=p.id WHERE e.id=target_id;
  IF posting_count<2 OR total<>0 OR clearing IS DISTINCT FROM expected
     OR EXISTS(SELECT 1 FROM ledger_lines WHERE entry_id=target_id AND account<>'CLEARING' AND amount_minor>0) THEN
    RAISE EXCEPTION 'Sandbox journal is not balanced';
  END IF;
  RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER sandbox_journal_balanced
  AFTER INSERT ON ledger_entries DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION assert_sandbox_journal_balanced();
CREATE CONSTRAINT TRIGGER sandbox_lines_balanced
  AFTER INSERT ON ledger_lines DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION assert_sandbox_journal_balanced();

CREATE FUNCTION reject_ledger_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Ledger is append-only'; END $$;
CREATE TRIGGER sandbox_entries_immutable BEFORE UPDATE OR DELETE ON ledger_entries
  FOR EACH ROW EXECUTE FUNCTION reject_ledger_change();
CREATE TRIGGER sandbox_lines_immutable BEFORE UPDATE OR DELETE ON ledger_lines
  FOR EACH ROW EXECUTE FUNCTION reject_ledger_change();
CREATE TRIGGER sandbox_purchase_amount_immutable
  BEFORE UPDATE OF id,currency,amount_minor,provider,provider_reference,captured_at ON purchases
  FOR EACH ROW EXECUTE FUNCTION reject_ledger_change();
