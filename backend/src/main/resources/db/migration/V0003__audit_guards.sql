SET LOCAL lock_timeout = '3s';

-- Fail closed on incompatible existing rows. Never rewrite committed evidence.
ALTER TABLE command_receipt
    ADD CHECK (principal ~ '^((USER|OPERATOR):[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|(SYSTEM|WORKER):null):(null|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$'),
    ADD CHECK (operation ~ '^[a-z][a-z0-9_.]{0,47}:[a-z_]{1,32}:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
    ADD CONSTRAINT receipt_audit FOREIGN KEY(id) REFERENCES audit_event(id) DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE audit_event
    ADD CHECK (resource_key ~ '^[a-z_]{1,32}:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
    ADD CHECK (version=1);

ALTER TABLE outbox
    ADD COLUMN leased boolean GENERATED ALWAYS AS (lease_token IS NOT NULL) STORED,
    ADD CHECK (aggregate_key=aggregate_key::uuid::text AND aggregate_version=1),
    ADD CHECK (octet_length(envelope::text)<=512 AND (envelope->>'occurredAt')::timestamptz=created_at),
    ADD CHECK (delivered_at IS NULL OR (attempts>0 AND delivered_at>=created_at)),
    ADD CHECK (NOT parked OR attempts>0),
    ADD CHECK (attempts<max_attempts OR parked OR delivered_at IS NOT NULL OR lease_token IS NOT NULL);

-- The only supported event is an exact reference to the audit row in this transaction.
CREATE FUNCTION verify_audit_reference() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NOT EXISTS (SELECT FROM mergebase.audit_event a
                   WHERE a.id=NEW.aggregate_key::uuid AND a.version=NEW.aggregate_version
                     AND a.correlation=(NEW.envelope->>'correlationId')::uuid
                     AND a.created_at=NEW.created_at) THEN
        RAISE EXCEPTION 'Invalid audit reference' USING ERRCODE='23514';
    END IF;
    RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION verify_audit_reference() FROM PUBLIC;
CREATE TRIGGER audit_reference BEFORE INSERT ON outbox
    FOR EACH ROW EXECUTE FUNCTION verify_audit_reference();

-- Do not expose another worker's bearer token via a table scan.
DO $$
DECLARE app text := current_database() || '_app';
BEGIN
    EXECUTE format('REVOKE SELECT ON outbox FROM %I',app);
    EXECUTE format('GRANT SELECT (id,created_at,version,aggregate_key,aggregate_version,event_type,
        envelope,next_run,delivered_at,attempts,max_attempts,leased,parked) ON outbox TO %I',app);
END $$;

-- Recheck expiry after acquiring the row lock, even if completion waited for another transaction.
CREATE OR REPLACE FUNCTION finish_event(event uuid, token uuid, disposition text, delay_ms integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, mergebase, pg_temp AS $$
BEGIN
    IF disposition IS NULL OR disposition NOT IN ('ACK','RETRY','PARK')
       OR delay_ms IS NULL OR delay_ms NOT BETWEEN 1 AND 3600000 THEN
        RAISE EXCEPTION 'Invalid completion';
    END IF;
    PERFORM 1 FROM mergebase.outbox WHERE id=event AND lease_token=token FOR UPDATE;
    IF NOT FOUND THEN RETURN false; END IF;
    UPDATE mergebase.outbox SET lease_token=NULL,version=version+1,
        delivered_at=CASE WHEN disposition='ACK' THEN clock_timestamp() END,
        parked=disposition='PARK' OR (disposition='RETRY' AND attempts>=max_attempts),
        next_run=clock_timestamp()+delay_ms*interval '1 millisecond'
      WHERE id=event AND lease_token=token AND next_run>clock_timestamp();
    IF NOT FOUND THEN RETURN false; END IF;
    IF disposition='ACK' THEN
        INSERT INTO mergebase.consumer_receipt(id,event_id,consumer)
            VALUES(gen_random_uuid(),event,'audit.dispatch.v1');
    END IF;
    RETURN true;
END $$;
