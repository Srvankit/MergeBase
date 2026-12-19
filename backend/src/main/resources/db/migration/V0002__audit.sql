SET LOCAL lock_timeout = '3s';

CREATE TABLE command_receipt (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK (version > 0),
    principal text NOT NULL CHECK (length(principal) BETWEEN 1 AND 100),
    operation text NOT NULL CHECK (length(operation) BETWEEN 1 AND 128),
    idem_key uuid NOT NULL,
    request_digest text NOT NULL CHECK (request_digest ~ '^v1:[0-9a-f]{64}$'),
    result_ref text NOT NULL CHECK (result_ref = id::text),
    UNIQUE (principal, operation, idem_key)
);

-- Account and operator references gain foreign keys when their owners ship.
CREATE TABLE audit_event (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK (version > 0),
    user_id uuid,
    operator_id uuid,
    actor_kind text NOT NULL,
    action text NOT NULL CHECK (action ~ '^[a-z][a-z0-9_.]{0,47}$'),
    resource_key text NOT NULL CHECK (resource_key ~ '^[a-z_]{1,32}:[0-9a-f-]{36}$'),
    correlation uuid NOT NULL,
    outcome text NOT NULL CHECK (outcome IN ('SUCCESS','DENIED','FAILURE')),
    metadata jsonb NOT NULL CHECK (metadata IN ('{}','{"source":"INTERNAL"}','{"source":"SCHEDULED"}')),
    CHECK (actor_kind IN ('USER','OPERATOR','SYSTEM','WORKER')
           AND (actor_kind='USER') = (user_id IS NOT NULL)
           AND (actor_kind='OPERATOR') = (operator_id IS NOT NULL))
);
CREATE INDEX audit_trace ON audit_event(correlation);

-- Reserved encrypted inbox. No provider adapters or runtime grants yet.
CREATE TABLE webhook_receipt (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    provider text NOT NULL,
    delivery_id text NOT NULL,
    body_digest text NOT NULL,
    payload_cipher bytea NOT NULL,
    attempts integer NOT NULL DEFAULT 0 CHECK(attempts>=0),
    next_run timestamptz NOT NULL DEFAULT now(),
    lease_until timestamptz,
    status text NOT NULL,
    UNIQUE(provider,delivery_id)
);

CREATE TABLE outbox (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    aggregate_key text NOT NULL,
    aggregate_version bigint NOT NULL CHECK(aggregate_version>0),
    event_type text NOT NULL CHECK(event_type='audit.recorded.v1'),
    envelope jsonb NOT NULL,
    next_run timestamptz NOT NULL DEFAULT now(),
    delivered_at timestamptz,
    attempts integer NOT NULL DEFAULT 0,
    max_attempts integer NOT NULL CHECK (max_attempts BETWEEN 1 AND 20),
    lease_token uuid,
    parked boolean NOT NULL DEFAULT false,
    CHECK (attempts BETWEEN 0 AND max_attempts),
    CHECK (NOT parked OR delivered_at IS NULL),
    CHECK (lease_token IS NULL OR (NOT parked AND delivered_at IS NULL AND attempts>0)),
    CHECK (envelope = jsonb_build_object('id',id,'type',event_type,'aggregateId',aggregate_key::uuid,
           'version',aggregate_version,'correlationId',(envelope->>'correlationId')::uuid,
           'occurredAt',envelope->>'occurredAt')
           AND envelope->>'correlationId' IS NOT NULL AND envelope->>'occurredAt' IS NOT NULL),
    UNIQUE(aggregate_key,aggregate_version,event_type)
);
CREATE INDEX job_due ON outbox(next_run,id) WHERE delivered_at IS NULL AND NOT parked;

CREATE TABLE consumer_receipt (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    event_id uuid NOT NULL REFERENCES outbox(id),
    consumer text NOT NULL,
    UNIQUE(event_id,consumer)
);

-- One due row per short transaction. A crashed final attempt parks on the next poll.
CREATE FUNCTION claim_event(wanted uuid, lease_ms integer) RETURNS SETOF outbox
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, mergebase, pg_temp AS $$
DECLARE job mergebase.outbox;
BEGIN
    IF lease_ms IS NULL OR lease_ms NOT BETWEEN 100 AND 300000 THEN
        RAISE EXCEPTION 'Invalid lease';
    END IF;
    SELECT * INTO job FROM mergebase.outbox
      WHERE delivered_at IS NULL AND NOT parked AND next_run <= clock_timestamp()
        AND (wanted IS NULL OR id=wanted)
      ORDER BY next_run,id LIMIT 1 FOR UPDATE SKIP LOCKED;
    IF NOT FOUND THEN RETURN; END IF;
    IF job.attempts >= job.max_attempts THEN
        UPDATE mergebase.outbox SET parked=true,lease_token=NULL,version=version+1 WHERE id=job.id;
        RETURN;
    END IF;
    RETURN QUERY UPDATE mergebase.outbox SET attempts=attempts+1,version=version+1,
        lease_token=gen_random_uuid(),next_run=clock_timestamp()+lease_ms*interval '1 millisecond'
        WHERE id=job.id RETURNING *;
END $$;

CREATE FUNCTION finish_event(event uuid, token uuid, disposition text, delay_ms integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, mergebase, pg_temp AS $$
BEGIN
    IF disposition IS NULL OR disposition NOT IN ('ACK','RETRY','PARK')
       OR delay_ms IS NULL OR delay_ms NOT BETWEEN 1 AND 3600000 THEN
        RAISE EXCEPTION 'Invalid completion';
    END IF;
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

REVOKE EXECUTE ON FUNCTION claim_event(uuid,integer), finish_event(uuid,uuid,text,integer) FROM PUBLIC;
DO $$
DECLARE app text := current_database() || '_app';
BEGIN
    EXECUTE format('GRANT SELECT ON command_receipt,audit_event,outbox,consumer_receipt TO %I',app);
    EXECUTE format('GRANT INSERT (id,principal,operation,idem_key,request_digest,result_ref) ON command_receipt TO %I',app);
    EXECUTE format('GRANT INSERT (id,user_id,operator_id,actor_kind,action,resource_key,correlation,outcome,metadata) ON audit_event TO %I',app);
    EXECUTE format('GRANT INSERT (id,aggregate_key,aggregate_version,event_type,envelope,max_attempts) ON outbox TO %I',app);
    EXECUTE format('GRANT EXECUTE ON FUNCTION claim_event(uuid,integer),finish_event(uuid,uuid,text,integer) TO %I',app);
END $$;
