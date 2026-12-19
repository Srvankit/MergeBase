SET LOCAL lock_timeout='3s';
-- Staff subjects and enrollment references belong exclusively to the pinned gateway.
CREATE TABLE operator (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    subject text NOT NULL UNIQUE CHECK(subject ~ '^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,199}$'),
    credential_id uuid NOT NULL UNIQUE,
    grants jsonb NOT NULL DEFAULT '[]' CHECK(grants IN (
        '[]','["Moderator"]','["Verification administrator"]','["Financial administrator"]',
        '["Dispute administrator"]','["Restricted Superadmin"]')),
    disabled boolean NOT NULL DEFAULT true,
    CHECK(disabled OR grants<>'[]')
);

-- A pending challenge has no MFA time. A successful exchange inserts a new
-- credential rather than promoting the browser's pending identifier.
CREATE TABLE operator_session (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    operator_id uuid NOT NULL REFERENCES operator(id),
    authority_version bigint NOT NULL CHECK(authority_version>0),
    digest text NOT NULL UNIQUE CHECK(digest ~ '^[A-Za-z0-9_-]{43}$'),
    mfa_at timestamptz,
    last_seen timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    absolute_end timestamptz NOT NULL,
    revoked_at timestamptz,
    predecessor uuid,
    exchanged boolean NOT NULL DEFAULT false,
    UNIQUE(operator_id,id),
    FOREIGN KEY(operator_id,predecessor) REFERENCES operator_session(operator_id,id),
    CHECK(created_at<=last_seen AND last_seen<expires_at AND expires_at<=absolute_end),
    CHECK(mfa_at IS NULL OR (mfa_at<=last_seen AND predecessor IS NULL)),
    CHECK(NOT exchanged OR (mfa_at IS NULL AND revoked_at IS NOT NULL))
);
CREATE INDEX operator_live ON operator_session(operator_id) WHERE revoked_at IS NULL;
CREATE INDEX operator_expiry ON operator_session(expires_at);
REVOKE ALL ON operator,operator_session FROM PUBLIC;

CREATE FUNCTION operator_epoch() RETURNS trigger LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.id<>OLD.id OR NEW.subject<>OLD.subject OR NEW.created_at<>OLD.created_at THEN
        RAISE EXCEPTION 'Operator identity is immutable' USING ERRCODE='23514';
    END IF;
    NEW.version := OLD.version+1;
    UPDATE mergebase.operator_session SET revoked_at=clock_timestamp(),version=version+1
        WHERE operator_id=OLD.id AND revoked_at IS NULL;
    RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION operator_epoch() FROM PUBLIC;
CREATE TRIGGER operator_transition BEFORE UPDATE ON operator
    FOR EACH ROW EXECUTE FUNCTION operator_epoch();

-- Owner connection only, never invoked at startup. No operator self-service.
CREATE FUNCTION manage_operator(task text, staff_subject text, enrollment uuid, role_label text,
                                expected bigint, trace uuid) RETURNS uuid LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE staff mergebase.operator; evidence uuid:=gen_random_uuid(); event_id uuid:=gen_random_uuid();
BEGIN
    IF current_user<>current_database()||'_owner' OR trace IS NULL THEN
        RAISE EXCEPTION 'Owner required' USING ERRCODE='42501';
    END IF;
    IF task='provision' AND expected=0 AND role_label IS NOT NULL THEN
        INSERT INTO mergebase.operator(subject,credential_id,grants)
        VALUES(staff_subject,enrollment,jsonb_build_array(role_label)) RETURNING * INTO staff;
    ELSE
        SELECT * INTO staff FROM mergebase.operator WHERE subject=staff_subject AND version=expected FOR UPDATE;
        IF NOT FOUND THEN RAISE EXCEPTION 'Unknown or stale operator'; END IF;
        IF task='activate' AND staff.disabled AND enrollment=staff.credential_id THEN
            UPDATE mergebase.operator SET disabled=false WHERE id=staff.id;
        ELSIF task='disable' AND NOT staff.disabled THEN
            UPDATE mergebase.operator SET disabled=true WHERE id=staff.id;
        ELSIF task='replace' AND enrollment<>staff.credential_id THEN
            UPDATE mergebase.operator SET credential_id=enrollment,disabled=true WHERE id=staff.id;
        ELSIF task='grant' AND role_label IS NOT NULL THEN
            UPDATE mergebase.operator SET grants=jsonb_build_array(role_label) WHERE id=staff.id;
        ELSE RAISE EXCEPTION 'Invalid operator change';
        END IF;
    END IF;
    INSERT INTO mergebase.audit_event(id,actor_kind,action,resource_key,correlation,outcome,metadata)
    VALUES(evidence,'SYSTEM','operator.'||task,'operator:'||staff.id,trace,'SUCCESS','{"source":"INTERNAL"}');
    INSERT INTO mergebase.outbox(id,aggregate_key,aggregate_version,event_type,envelope,max_attempts)
    VALUES(event_id,evidence::text,1,'audit.recorded.v1',jsonb_build_object('id',event_id,
        'type','audit.recorded.v1','aggregateId',evidence,'version',1,'correlationId',trace,'occurredAt',now()),5);
    RETURN staff.id;
END $$;
REVOKE ALL ON FUNCTION manage_operator(text,text,uuid,text,bigint,uuid) FROM PUBLIC;
