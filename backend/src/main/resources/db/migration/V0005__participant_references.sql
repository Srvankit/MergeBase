SET LOCAL lock_timeout='3s';
-- Run after authoritative import, if any. Never manufacture an account to repair attribution.
ALTER TABLE command_receipt ADD COLUMN user_id uuid GENERATED ALWAYS AS
    (CASE WHEN principal LIKE 'USER:%' THEN split_part(principal,':',2)::uuid END) STORED;
ALTER TABLE command_receipt ADD CONSTRAINT receipt_account FOREIGN KEY(user_id) REFERENCES account(id) NOT VALID;
ALTER TABLE audit_event ADD CONSTRAINT audit_account FOREIGN KEY(user_id) REFERENCES account(id) NOT VALID;
ALTER TABLE audit_event VALIDATE CONSTRAINT audit_account;
ALTER TABLE command_receipt VALIDATE CONSTRAINT receipt_account;
CREATE INDEX receipt_account_lookup ON command_receipt(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX audit_account_lookup ON audit_event(user_id) WHERE user_id IS NOT NULL;
