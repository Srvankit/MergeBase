SET LOCAL lock_timeout='3s';
-- Reconcile existing attribution before validation. Never infer staff from account IDs.
ALTER TABLE command_receipt ADD COLUMN operator_id uuid GENERATED ALWAYS AS
    (CASE WHEN principal LIKE 'OPERATOR:%' THEN split_part(principal,':',2)::uuid END) STORED;
ALTER TABLE command_receipt ADD CONSTRAINT receipt_operator FOREIGN KEY(operator_id) REFERENCES operator(id) NOT VALID;
ALTER TABLE audit_event ADD CONSTRAINT audit_operator FOREIGN KEY(operator_id) REFERENCES operator(id) NOT VALID;
ALTER TABLE audit_event VALIDATE CONSTRAINT audit_operator;
ALTER TABLE command_receipt VALIDATE CONSTRAINT receipt_operator;
CREATE INDEX receipt_operator_lookup ON command_receipt(operator_id) WHERE operator_id IS NOT NULL;
CREATE INDEX audit_operator_lookup ON audit_event(operator_id) WHERE operator_id IS NOT NULL;
