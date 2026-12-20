SET LOCAL lock_timeout='3s';

-- Fail on orphaned legacy principals. Do not infer tenants from resource names.
ALTER TABLE command_receipt ADD COLUMN org_id uuid GENERATED ALWAYS AS
    (CASE WHEN split_part(principal,':',3) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          THEN split_part(principal,':',3)::uuid END) STORED;
ALTER TABLE command_receipt ADD CONSTRAINT receipt_org FOREIGN KEY(org_id) REFERENCES organization(id) NOT VALID;
ALTER TABLE command_receipt VALIDATE CONSTRAINT receipt_org;
CREATE INDEX receipt_org_lookup ON command_receipt(org_id) WHERE org_id IS NOT NULL;

-- Older audit rows have no tenant field. Their linked receipt retains any historical scope.
ALTER TABLE audit_event ADD COLUMN org_id uuid REFERENCES organization(id);
CREATE INDEX audit_org_lookup ON audit_event(org_id,created_at) WHERE org_id IS NOT NULL;
DO $$
BEGIN
    EXECUTE format('GRANT INSERT (org_id) ON mergebase.audit_event TO %I',current_database()||'_app');
END $$;
