SET LOCAL lock_timeout='3s';
-- The owner supplies only a digest to Flyway. No raw capability in schema history.
CREATE FUNCTION identity_guard(proof text) RETURNS void LANGUAGE plpgsql
SET search_path = pg_catalog, mergebase, pg_temp AS $$
BEGIN
    IF encode(sha256(convert_to(proof,'UTF8')),'hex') IS DISTINCT FROM '${identityDigest}' THEN
        RAISE EXCEPTION 'Identity capability required' USING ERRCODE='42501';
    END IF;
END $$;

CREATE TABLE account (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    handle text UNIQUE NOT NULL CHECK(handle ~ '^[a-z0-9_-]{2,48}$'),
    status text NOT NULL CHECK(status IN ('pending','active','restricted','closed')),
    onboarding jsonb NOT NULL DEFAULT '{}' CHECK(jsonb_typeof(onboarding)='object'),
    settings jsonb NOT NULL DEFAULT '{}' CHECK(jsonb_typeof(settings)='object')
);
CREATE TABLE external_identity (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    user_id uuid NOT NULL REFERENCES account,
    provider text NOT NULL CHECK(provider='github'),
    subject text NOT NULL CHECK(subject ~ '^[1-9][0-9]{0,18}$'),
    UNIQUE(provider,subject), UNIQUE(user_id,provider)
);
CREATE TABLE user_role (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    user_id uuid NOT NULL REFERENCES account,
    role_name text NOT NULL CHECK(role_name IN ('Hunter','Learner','Funder','Company','Maintainer')),
    revoked_at timestamptz, UNIQUE(user_id,role_name)
);
CREATE TABLE browser_session (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    user_id uuid NOT NULL REFERENCES account,
    token_digest text NOT NULL UNIQUE CHECK(token_digest ~ '^[A-Za-z0-9_-]{43}$'),
    active_role text,
    last_seen timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    absolute_end timestamptz NOT NULL,
    revoked_at timestamptz, rotated_at timestamptz,
    FOREIGN KEY(user_id,active_role) REFERENCES user_role(user_id,role_name),
    CHECK(created_at<=last_seen AND last_seen<expires_at AND expires_at<=absolute_end)
);
CREATE INDEX live_sessions ON browser_session(user_id) WHERE revoked_at IS NULL;
CREATE INDEX session_expiry ON browser_session(expires_at);
CREATE TABLE oauth_flow (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    state_digest text NOT NULL UNIQUE CHECK(state_digest ~ '^[A-Za-z0-9_-]{43}$'),
    browser_digest text NOT NULL CHECK(browser_digest ~ '^[A-Za-z0-9_-]{43}$'),
    session_id uuid REFERENCES browser_session,
    redirect_path text NOT NULL CHECK(redirect_path ~ '^/[a-z0-9/-]{0,159}$' AND redirect_path NOT LIKE '%//%'),
    verifier_cipher bytea NOT NULL,
    expires_at timestamptz NOT NULL CHECK(expires_at>created_at AND expires_at<=created_at+interval '10 minutes'),
    used_at timestamptz, finalized boolean NOT NULL DEFAULT false,
    CHECK(NOT finalized OR used_at IS NOT NULL),
    CHECK(CASE WHEN used_at IS NULL THEN length(verifier_cipher) BETWEEN 44 AND 256 ELSE length(verifier_cipher)=0 END)
);
CREATE INDEX flow_expiry ON oauth_flow(expires_at);

-- Widen only the event whitelist and its version rule. The runtime can still
-- submit only the original audit envelope. Owner routines emit identity events.
DO $$
DECLARE version_rule name;
BEGIN
    SELECT conname INTO STRICT version_rule FROM pg_constraint
    WHERE conrelid='mergebase.outbox'::regclass AND contype='c'
        AND pg_get_constraintdef(oid) LIKE '%aggregate_key%aggregate_version = 1%';
    EXECUTE format('ALTER TABLE mergebase.outbox DROP CONSTRAINT %I',version_rule);
END $$;
ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('audit.recorded.v1','account.changed.v1','session.revoked.v1')),
    ADD CHECK(aggregate_key=aggregate_key::uuid::text AND (event_type<>'audit.recorded.v1' OR aggregate_version=1));

CREATE OR REPLACE FUNCTION verify_audit_reference() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.event_type='audit.recorded.v1' THEN
        IF EXISTS (SELECT FROM mergebase.audit_event a
            WHERE a.id=NEW.aggregate_key::uuid AND a.version=NEW.aggregate_version
            AND a.correlation=(NEW.envelope->>'correlationId')::uuid AND a.created_at=NEW.created_at)
        THEN RETURN NEW; END IF;
    ELSIF current_user=current_database()||'_owner' THEN
        IF NEW.event_type='account.changed.v1' AND EXISTS
           (SELECT FROM mergebase.account WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='session.revoked.v1' AND EXISTS
           (SELECT FROM mergebase.browser_session WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version
               AND revoked_at IS NOT NULL)
        THEN RETURN NEW; END IF;
    END IF;
    RAISE EXCEPTION 'Invalid event reference' USING ERRCODE='23514';
END $$;

CREATE FUNCTION identity_event(kind text,aggregate uuid,revision bigint,trace uuid,attempt_limit integer)
RETURNS void LANGUAGE sql SET search_path=pg_catalog,mergebase,pg_temp AS $$
    INSERT INTO mergebase.outbox(id,aggregate_key,aggregate_version,event_type,envelope,max_attempts)
    SELECT eid,aggregate::text,revision,kind,jsonb_build_object('id',eid,'type',kind,'aggregateId',aggregate,
        'version',revision,'correlationId',trace,'occurredAt',now()),attempt_limit
    FROM (SELECT gen_random_uuid() eid) generated
$$;
REVOKE ALL ON FUNCTION identity_event(text,uuid,bigint,uuid,integer) FROM PUBLIC;

CREATE FUNCTION account_boundary() RETURNS trigger LANGUAGE plpgsql
SET search_path = pg_catalog, mergebase, pg_temp AS $$
BEGIN
    IF OLD.status<>NEW.status AND (OLD.status,NEW.status) NOT IN
       (('pending','active'),('active','restricted'),('restricted','active'),('active','closed')) THEN
        RAISE EXCEPTION 'Invalid account transition';
    END IF;
    IF OLD.status<>NEW.status THEN
        UPDATE mergebase.browser_session SET revoked_at=now(),version=version+1
        WHERE user_id=OLD.id AND revoked_at IS NULL;
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER lifecycle BEFORE UPDATE OF status ON account FOR EACH ROW EXECUTE FUNCTION account_boundary();

CREATE FUNCTION start_flow(proof text, fid uuid, state_hash text, binding text, path text, cipher bytea)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, mergebase, pg_temp AS $$
BEGIN
    PERFORM mergebase.identity_guard(proof);
    INSERT INTO mergebase.oauth_flow(id,state_digest,browser_digest,redirect_path,verifier_cipher,expires_at)
    VALUES(fid,state_hash,binding,path,cipher,now()+interval '5 minutes');
END $$;

CREATE FUNCTION read_flow(proof text, fid uuid, state_hash text, binding text, consume boolean)
RETURNS TABLE(flow_id uuid,cipher bytea,path text,deadline timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, mergebase, pg_temp AS $$
BEGIN
    PERFORM mergebase.identity_guard(proof);
    SELECT id,verifier_cipher,redirect_path,expires_at INTO flow_id,cipher,path,deadline
    FROM mergebase.oauth_flow WHERE browser_digest=binding AND used_at IS NULL
    AND CASE WHEN consume THEN state_digest=state_hash ELSE id=fid END FOR UPDATE;
    IF NOT FOUND OR deadline<=clock_timestamp() THEN RETURN; END IF;
    IF consume THEN
        UPDATE mergebase.oauth_flow SET used_at=clock_timestamp(),verifier_cipher=''::bytea,version=version+1
        WHERE id=flow_id;
    END IF;
    RETURN NEXT;
END $$;

CREATE FUNCTION finish_login(proof text, fid uuid, github text, digest text, idle integer, lifetime integer,trace uuid,attempt_limit integer)
RETURNS TABLE(uid uuid,sid uuid,provisioned boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, mergebase, pg_temp AS $$
BEGIN
    PERFORM mergebase.identity_guard(proof);
    IF idle IS NULL OR lifetime IS NULL OR idle NOT BETWEEN 60 AND 3600 OR lifetime NOT BETWEEN idle AND 86400 THEN RAISE EXCEPTION 'Invalid lifetime'; END IF;
    UPDATE mergebase.oauth_flow SET finalized=true,version=version+1
    WHERE id=fid AND used_at IS NOT NULL AND NOT finalized AND session_id IS NULL AND expires_at>clock_timestamp();
    IF NOT FOUND THEN RETURN; END IF;
    PERFORM pg_advisory_xact_lock(github::bigint);
    SELECT user_id INTO uid FROM mergebase.external_identity WHERE provider='github' AND subject=github;
    provisioned := NOT FOUND;
    IF provisioned THEN
        uid := gen_random_uuid();
        INSERT INTO mergebase.account(id,handle,status) VALUES(uid,'mb-'||uid,'pending');
        PERFORM mergebase.identity_event('account.changed.v1',uid,1,trace,attempt_limit);
        INSERT INTO mergebase.external_identity(user_id,provider,subject) VALUES(uid,'github',github);
    END IF;
    PERFORM FROM mergebase.account WHERE id=uid AND status IN ('pending','active') FOR UPDATE;
    IF NOT FOUND THEN RETURN; END IF;
    INSERT INTO mergebase.browser_session(user_id,token_digest,active_role,expires_at,absolute_end)
    SELECT uid,digest,(SELECT role_name FROM mergebase.user_role WHERE user_id=uid AND revoked_at IS NULL
                       ORDER BY role_name LIMIT 1),now()+make_interval(secs=>idle),now()+make_interval(secs=>lifetime)
    RETURNING id INTO sid;
    RETURN NEXT;
END $$;

CREATE FUNCTION session_live(deadline timestamptz,instant timestamptz) RETURNS boolean
LANGUAGE sql IMMUTABLE STRICT SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT deadline>instant
$$;
REVOKE ALL ON FUNCTION session_live(timestamptz,timestamptz) FROM PUBLIC;

-- Account before session is the lock order for all authenticated operations.
CREATE FUNCTION participant(proof text,digest text,idle integer)
RETURNS TABLE(uid uuid,sid uuid,state text,rev bigint,deadline timestamptz,selected text,roles text,preferences text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, mergebase, pg_temp AS $$
DECLARE instant timestamptz;
BEGIN
    PERFORM mergebase.identity_guard(proof);
    IF idle IS NULL OR (idle<>0 AND idle NOT BETWEEN 60 AND 3600) THEN RAISE EXCEPTION 'Invalid idle window'; END IF;
    SELECT a.id,a.status,a.version,a.settings::text INTO uid,state,rev,preferences
    FROM mergebase.account a JOIN mergebase.browser_session s ON s.user_id=a.id
    WHERE s.token_digest=digest AND s.revoked_at IS NULL AND a.status IN ('pending','active') FOR UPDATE OF a;
    IF NOT FOUND THEN RETURN; END IF;
    SELECT id,expires_at,active_role INTO sid,deadline,selected FROM mergebase.browser_session
    WHERE token_digest=digest AND user_id=uid AND revoked_at IS NULL FOR UPDATE;
    instant := clock_timestamp();
    IF NOT FOUND OR NOT mergebase.session_live(deadline,instant) THEN RETURN; END IF;
    SELECT string_agg(role_name,',' ORDER BY role_name) INTO roles FROM mergebase.user_role
    WHERE user_id=uid AND revoked_at IS NULL;
    IF state='active' AND (selected IS NULL OR roles IS NULL OR NOT selected=ANY(string_to_array(roles,','))) THEN RETURN; END IF;
    UPDATE mergebase.browser_session SET last_seen=instant,
        expires_at=least(absolute_end,instant+make_interval(secs=>idle))
    WHERE id=sid AND idle>0 AND last_seen<=instant-interval '30 seconds';
    SELECT expires_at INTO deadline FROM mergebase.browser_session WHERE id=sid;
    RETURN NEXT;
END $$;

CREATE FUNCTION change_identity(proof text,digest text,action text,expected bigint,payload jsonb,replacement text,idle integer,trace uuid,attempt_limit integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, mergebase, pg_temp AS $$
DECLARE p record; progress jsonb; choice text;
BEGIN
    SELECT * INTO p FROM mergebase.participant(proof,digest,idle);
    IF NOT FOUND THEN RETURN false; END IF;
    IF action='logout' THEN
        UPDATE mergebase.browser_session SET revoked_at=clock_timestamp(),version=version+1 WHERE id=p.sid;
        PERFORM mergebase.identity_event('session.revoked.v1',id,version,trace,attempt_limit)
            FROM mergebase.browser_session WHERE id=p.sid;
        RETURN true;
    END IF;
    IF p.rev IS DISTINCT FROM expected THEN RETURN false; END IF;
    IF action='onboarding' AND p.state='pending' THEN
        UPDATE mergebase.account SET onboarding=payload,version=version+1 WHERE id=p.uid;
    ELSIF action='settings' AND p.state='active' THEN
        UPDATE mergebase.account SET settings=payload,version=version+1 WHERE id=p.uid;
    ELSIF action='complete' AND p.state='pending' THEN
        SELECT onboarding INTO progress FROM mergebase.account WHERE id=p.uid;
        choice := coalesce(progress->>'active',progress->'roles'->>0);
        IF choice IS NULL OR NOT (progress->'roles' ? choice) OR progress->>'stage' IS DISTINCT FROM 'Review'
           OR coalesce(progress->>'handle','') !~ '^[a-z0-9_-]{2,32}$' THEN RETURN false; END IF;
        INSERT INTO mergebase.user_role(user_id,role_name) SELECT p.uid,jsonb_array_elements_text(progress->'roles');
        UPDATE mergebase.account SET handle=progress->>'handle',settings=progress,status='active',version=version+1 WHERE id=p.uid;
        -- The lifecycle trigger revoked every pending credential. Replace this one atomically.
        UPDATE mergebase.browser_session SET token_digest=replacement,active_role=choice,
            rotated_at=clock_timestamp(),revoked_at=NULL,version=version+1 WHERE id=p.sid;
    ELSIF action='role' AND p.state='active' AND payload->>'role'=ANY(string_to_array(p.roles,',')) THEN
        UPDATE mergebase.account SET version=version+1 WHERE id=p.uid;
        UPDATE mergebase.browser_session SET token_digest=replacement,active_role=payload->>'role',
            rotated_at=clock_timestamp(),version=version+1 WHERE id=p.sid;
    ELSE RETURN false;
    END IF;
    PERFORM mergebase.identity_event('account.changed.v1',p.uid,p.rev+1,trace,attempt_limit);
    IF action='complete' THEN
        PERFORM mergebase.identity_event('session.revoked.v1',id,version,trace,attempt_limit)
            FROM mergebase.browser_session WHERE user_id=p.uid AND revoked_at=now();
    END IF;
    RETURN true;
END $$;

DO $$
DECLARE fn regprocedure;
BEGIN
    FOR fn IN SELECT oid::regprocedure FROM pg_proc WHERE pronamespace='mergebase'::regnamespace
        AND proname IN ('start_flow','read_flow','finish_login','participant','change_identity','identity_guard','account_boundary')
    LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn);
        IF fn::text !~ '(identity_guard|account_boundary)' THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn,current_database()||'_app');
        END IF;
    END LOOP;
END $$;
