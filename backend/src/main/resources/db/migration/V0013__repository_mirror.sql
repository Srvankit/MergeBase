SET LOCAL lock_timeout='3s';
CREATE TABLE installation (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    github_id bigint UNIQUE NOT NULL CHECK(github_id>0),
    owner_subject bigint NOT NULL CHECK(owner_subject>0),
    org_id uuid NOT NULL REFERENCES organization,
    user_id uuid NOT NULL REFERENCES account,
    session_id uuid NOT NULL REFERENCES browser_session,
    state_hash bytea UNIQUE NOT NULL CHECK(length(state_hash)=32),
    expires_at timestamptz NOT NULL,
    consumed_at timestamptz,
    status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','active','suspended')),
    next_sync timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX installation_org ON installation(org_id);
CREATE TABLE repository (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    github_id bigint UNIQUE NOT NULL CHECK(github_id>0),
    installation_id uuid NOT NULL REFERENCES installation,
    full_name text NOT NULL CHECK(full_name ~ '^[a-zA-Z0-9-]{1,39}/[a-zA-Z0-9_.-]{1,100}$'),
    verification text NOT NULL DEFAULT 'pending' CHECK(verification IN ('pending','verified','suspended','removed')),
    opted_out boolean NOT NULL DEFAULT false,
    sync_cursor text, etag text
);
CREATE INDEX repository_install ON repository(installation_id);
CREATE TABLE repository_grant (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    repo_id uuid NOT NULL REFERENCES repository,
    user_id uuid NOT NULL REFERENCES account,
    capability text NOT NULL CHECK(capability='admin'),
    checked_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz,
    UNIQUE(repo_id,user_id,capability)
);
CREATE TABLE issue (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    repo_id uuid NOT NULL REFERENCES repository,
    github_id bigint UNIQUE NOT NULL CHECK(github_id>0),
    issue_no bigint NOT NULL CHECK(issue_no>0),
    title text NOT NULL CHECK(length(title) BETWEEN 1 AND 1024),
    status text NOT NULL CHECK(status IN ('open','closed')),
    remote_updated timestamptz NOT NULL, UNIQUE(repo_id,issue_no)
);
REVOKE ALL ON installation,repository,repository_grant,issue FROM PUBLIC;
ALTER TABLE webhook_receipt ADD COLUMN event_name text, ADD COLUMN key_version integer, ADD COLUMN lease_id uuid,
    ADD COLUMN conflict boolean NOT NULL DEFAULT false;
CREATE SEQUENCE github_nonce NO CYCLE;
CREATE INDEX github_ready ON webhook_receipt(next_run) WHERE provider='github' AND status IN ('ready','leased');



ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('audit.recorded.v1','account.changed.v1','session.revoked.v1',
        'organization.changed.v1','membership.changed.v1','installation.changed.v1','repository.changed.v1','issue.synced.v1'));

CREATE OR REPLACE FUNCTION verify_audit_reference() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.event_type='audit.recorded.v1' THEN
        IF EXISTS (SELECT FROM mergebase.audit_event a
            WHERE a.id=NEW.aggregate_key::uuid AND a.version=NEW.aggregate_version
            AND a.correlation=(NEW.envelope->>'correlationId')::uuid AND a.created_at=NEW.created_at)
        THEN RETURN NEW; END IF;
    ELSIF current_user=current_database()||'_owner' THEN
        IF NEW.event_type='installation.changed.v1' AND EXISTS
           (SELECT FROM mergebase.installation WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='repository.changed.v1' AND EXISTS
           (SELECT FROM mergebase.repository WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='issue.synced.v1' AND EXISTS
           (SELECT FROM mergebase.issue WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='organization.changed.v1' AND EXISTS
           (SELECT FROM mergebase.organization WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='membership.changed.v1' AND EXISTS
           (SELECT FROM mergebase.membership WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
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

-- Only the trusted provisioning owner may request a setup challenge.
CREATE FUNCTION issue_installation(sid uuid,tenant uuid,owner_id bigint,provider_id bigint)
RETURNS text LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE uid uuid; challenge text:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
        iid uuid; evidence uuid:=gen_random_uuid();
BEGIN
    SELECT m.user_id INTO STRICT uid FROM browser_session s JOIN account a ON a.id=s.user_id
      JOIN user_role r ON r.user_id=a.id AND r.role_name=s.active_role
      JOIN membership m ON m.user_id=a.id JOIN organization o ON o.id=m.org_id
      WHERE s.id=sid AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp()
      AND a.status='active' AND r.role_name='Company' AND r.revoked_at IS NULL
      AND m.active AND m.seat='owner' AND o.id=tenant AND o.verification<>'restricted' FOR UPDATE;
    INSERT INTO installation(github_id,owner_subject,org_id,user_id,session_id,state_hash,expires_at)
        VALUES(provider_id,owner_id,tenant,uid,sid,sha256(convert_to(challenge,'UTF8')),clock_timestamp()+interval '5 min')
    ON CONFLICT(github_id) DO UPDATE SET session_id=sid,state_hash=excluded.state_hash,
        expires_at=excluded.expires_at,version=installation.version+1,consumed_at=NULL,status='pending'
        WHERE installation.status<>'active' AND installation.org_id=tenant AND installation.user_id=uid
          AND installation.owner_subject=owner_id RETURNING id INTO STRICT iid;
    INSERT INTO audit_event(id,org_id,actor_kind,action,resource_key,correlation,outcome,metadata)
        VALUES(evidence,tenant,'SYSTEM','installation.challenge','installation:'||iid,evidence,'SUCCESS','{"source":"INTERNAL"}');
    PERFORM identity_event('audit.recorded.v1',evidence,1,evidence,5);
    RETURN challenge;
END $$;
REVOKE ALL ON FUNCTION issue_installation(uuid,uuid,bigint,bigint) FROM PUBLIC;

CREATE FUNCTION github_public() RETURNS TABLE(id uuid,github_id bigint,full_name text,created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT r.id,r.github_id,r.full_name,r.created_at FROM repository r JOIN installation i ON i.id=r.installation_id
    JOIN organization o ON o.id=i.org_id JOIN membership m ON m.org_id=o.id AND m.user_id=i.user_id
    JOIN account a ON a.id=m.user_id JOIN user_role u ON u.user_id=a.id AND u.role_name='Company'
    JOIN repository_grant g ON g.repo_id=r.id AND g.user_id=a.id
    WHERE i.status='active' AND o.verification<>'restricted' AND r.verification='verified' AND NOT r.opted_out
      AND m.active AND m.seat='owner' AND a.status='active' AND u.revoked_at IS NULL AND g.revoked_at IS NULL
      AND g.checked_at>now()-interval '15 min'
$$;

CREATE FUNCTION github_plan(proof text,provider_id bigint, digest bytea, sid uuid)
RETURNS TABLE(iid uuid,tenant uuid,uid uuid,subject text,owner_id bigint,rev bigint,used boolean,bound text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(proof);
    RETURN QUERY SELECT i.id,i.org_id,i.user_id,e.subject,i.owner_subject,i.version,i.consumed_at IS NOT NULL,
        (SELECT string_agg(r.github_id::text,',' ORDER BY r.github_id) FROM repository r
         WHERE r.installation_id=i.id AND r.verification='verified' AND NOT r.opted_out)
      FROM installation i JOIN external_identity e ON e.user_id=i.user_id AND e.provider='github'
      WHERE i.github_id=provider_id AND ((digest IS NULL AND sid IS NULL AND i.status='active') OR
        (i.session_id=sid AND i.state_hash=digest AND ((i.status='pending' AND i.expires_at>clock_timestamp()) OR i.status='active')));
END $$;

-- No network I/O while these locks are held. NULL snapshot quarantines the installation.
CREATE FUNCTION github_apply(proof text,iid uuid,expected bigint,sid uuid,docs jsonb,trace uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE inst installation; r repository; item jsonb; ticket jsonb; t issue; evidence uuid:=gen_random_uuid();
BEGIN
    PERFORM identity_guard(proof);
    SELECT * INTO STRICT inst FROM installation WHERE id=iid;
    IF expected IS NULL OR trace IS NULL THEN RAISE EXCEPTION 'Missing synchronization fence'; END IF;
    IF docs IS NOT NULL THEN
        PERFORM FROM account a JOIN user_role u ON u.user_id=a.id JOIN membership m ON m.user_id=a.id
            JOIN organization o ON o.id=m.org_id WHERE a.id=inst.user_id AND a.status='active'
            AND u.role_name='Company' AND u.revoked_at IS NULL AND o.id=inst.org_id AND o.verification<>'restricted'
            AND m.seat='owner' AND m.active FOR UPDATE;
        IF NOT FOUND THEN RAISE EXCEPTION 'Authority changed' USING ERRCODE='42501'; END IF;
    END IF;
    SELECT * INTO STRICT inst FROM installation WHERE id=iid FOR UPDATE;
    IF inst.version<>expected OR (sid IS NULL AND inst.status<>'active') THEN
        RAISE EXCEPTION 'Stale snapshot' USING ERRCODE='23514';
    END IF;
    IF sid IS NOT NULL THEN
        PERFORM company_subject(proof,inst.user_id,sid);
        IF inst.session_id<>sid OR inst.consumed_at IS NOT NULL OR inst.expires_at<=clock_timestamp()
            OR inst.status<>'pending' OR docs IS NULL THEN RAISE EXCEPTION 'Expired state' USING ERRCODE='42501'; END IF;
    END IF;
    UPDATE installation SET version=version+1,status=CASE WHEN docs IS NULL THEN 'suspended' ELSE 'active' END,
        consumed_at=coalesce(consumed_at,clock_timestamp()),next_sync=now()+interval '5 min' WHERE id=iid;
    PERFORM identity_event('installation.changed.v1',iid,expected+1,trace,5);
    FOR r IN UPDATE repository SET version=version+1,verification='suspended'
        WHERE installation_id=iid AND verification='verified'
          AND NOT EXISTS(SELECT FROM jsonb_array_elements(docs) d WHERE (d->>'id')::bigint=github_id)
        RETURNING * LOOP
        UPDATE repository_grant SET revoked_at=clock_timestamp(),version=version+1 WHERE repo_id=r.id AND revoked_at IS NULL;
        PERFORM identity_event('repository.changed.v1',r.id,r.version,trace,5);
    END LOOP;
    FOR item IN SELECT value FROM jsonb_array_elements(docs) LOOP
        INSERT INTO repository(github_id,installation_id,full_name) VALUES((item->>'id')::bigint,iid,item->>'name')
            ON CONFLICT(github_id) DO NOTHING;
        SELECT * INTO STRICT r FROM repository WHERE github_id=(item->>'id')::bigint AND installation_id=iid FOR UPDATE;
        IF r.opted_out OR r.verification='removed' OR (r.verification='suspended' AND sid IS NULL) THEN CONTINUE; END IF;
        IF r.verification='suspended' THEN
            UPDATE repository SET verification='pending',version=version+1 WHERE id=r.id;
        END IF;
        UPDATE repository SET full_name=item->>'name',verification='verified',version=version+1,
            sync_cursor=item->>'cursor',etag=item->>'etag' WHERE id=r.id RETURNING * INTO r;
        INSERT INTO repository_grant(repo_id,user_id,capability) VALUES(r.id,inst.user_id,'admin')
            ON CONFLICT(repo_id,user_id,capability) DO UPDATE SET version=repository_grant.version+1,
            checked_at=now(),revoked_at=NULL WHERE repository_grant.revoked_at IS NULL OR sid IS NOT NULL;
        PERFORM identity_event('repository.changed.v1',r.id,r.version,trace,5);
        FOR ticket IN SELECT value FROM jsonb_array_elements(item->'issues') LOOP
            INSERT INTO issue(repo_id,github_id,issue_no,title,status,remote_updated)
            VALUES(r.id,(ticket->>'id')::bigint,(ticket->>'number')::bigint,ticket->>'title',ticket->>'state',
                   (ticket->>'updated')::timestamptz)
            ON CONFLICT(github_id) DO UPDATE SET title=excluded.title,status=excluded.status,
                remote_updated=excluded.remote_updated,version=issue.version+1
                WHERE issue.repo_id=excluded.repo_id AND issue.issue_no=excluded.issue_no
                    AND issue.remote_updated<excluded.remote_updated RETURNING * INTO t;
            IF FOUND THEN
                PERFORM identity_event('issue.synced.v1',t.id,t.version,trace,5);
            ELSIF NOT EXISTS(SELECT FROM issue WHERE github_id=(ticket->>'id')::bigint AND repo_id=r.id
                    AND issue_no=(ticket->>'number')::bigint AND (remote_updated>(ticket->>'updated')::timestamptz
                    OR (title=ticket->>'title' AND status=ticket->>'state'))) THEN
                RAISE EXCEPTION 'Ambiguous issue';
            END IF;
        END LOOP;
    END LOOP;
    IF sid IS NOT NULL THEN
        PERFORM company_subject(proof,inst.user_id,sid);
        IF inst.expires_at<=clock_timestamp() THEN RAISE EXCEPTION 'Expired state' USING ERRCODE='42501'; END IF;
    END IF;
    IF sid IS NULL THEN
        INSERT INTO audit_event(id,org_id,actor_kind,action,resource_key,correlation,outcome,metadata)
        VALUES(evidence,inst.org_id,'WORKER',CASE WHEN docs IS NULL THEN 'installation.suspend' ELSE 'installation.sync' END,
            'installation:'||iid,trace,'SUCCESS','{"source":"SCHEDULED"}');
        PERFORM identity_event('audit.recorded.v1',evidence,1,trace,5);
    END IF;
END $$;

CREATE FUNCTION github_sequence(proof text) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(proof);
    RETURN nextval('mergebase.github_nonce');
END $$;

CREATE FUNCTION github_receive(proof text,delivery uuid,digest text,cipher bytea,kid integer,kind text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE receipt webhook_receipt;
BEGIN
    PERFORM identity_guard(proof);
    IF kind IS NULL OR kind NOT IN ('installation','installation_repositories','repository','issues')
        OR digest IS NULL OR cipher IS NULL OR kid IS NULL THEN RAISE EXCEPTION 'Invalid receipt'; END IF;
    IF digest !~ '^[a-f0-9]{64}$' OR length(cipher) NOT BETWEEN 28 AND 512 OR kid<=0 THEN
        RAISE EXCEPTION 'Invalid routing envelope'; END IF;
    INSERT INTO webhook_receipt(id,provider,delivery_id,body_digest,payload_cipher,key_version,status,event_name)
        VALUES(gen_random_uuid(),'github',delivery::text,digest,cipher,kid,'ready',kind)
        ON CONFLICT(provider,delivery_id) DO NOTHING;
    SELECT * INTO STRICT receipt FROM webhook_receipt WHERE provider='github' AND delivery_id=delivery::text FOR UPDATE;
    IF receipt.body_digest<>digest OR receipt.event_name IS DISTINCT FROM kind THEN
        UPDATE webhook_receipt SET conflict=true WHERE id=receipt.id;
        RETURN NULL;
    END IF;
    RETURN receipt.id;
END $$;

CREATE FUNCTION github_claim(proof text,lease uuid) RETURNS SETOF webhook_receipt
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(proof);
    RETURN QUERY UPDATE webhook_receipt SET lease_id=lease,lease_until=now()+interval '2 minutes',
        status='leased',version=version+1,attempts=attempts+1 WHERE id=(
        SELECT w.id FROM webhook_receipt w WHERE provider='github' AND next_run<=now()
        AND (w.status='ready' OR (w.status='leased' AND w.lease_until<=now()))
        ORDER BY next_run,id LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING *;
END $$;

CREATE FUNCTION github_finish(proof text,rid uuid,lease uuid,success boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(proof);
    UPDATE webhook_receipt SET status=CASE WHEN success THEN 'done' WHEN attempts>=5 THEN 'dead' ELSE 'ready' END,
        next_run=now()+interval '30 seconds'*power(2,least(attempts,5)),lease_id=NULL,lease_until=NULL,version=version+1,
        payload_cipher=CASE WHEN success OR attempts>=5 THEN ''::bytea ELSE payload_cipher END
        WHERE id=rid AND provider='github' AND status='leased' AND lease_id=lease AND lease_until>clock_timestamp();
    IF NOT FOUND THEN RAISE EXCEPTION 'Stale lease'; END IF;
END $$;


-- A later account/tenant recovery must never resurrect an old grant or pending challenge.
CREATE FUNCTION github_restrict() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE tenant uuid; uid uuid; inst installation; repo repository; trace uuid; evidence uuid;
BEGIN
    IF TG_TABLE_NAME='organization' THEN tenant:=NEW.id;
    ELSIF TG_TABLE_NAME='account' THEN uid:=NEW.id;
    ELSE uid:=NEW.user_id;
    END IF;
    FOR inst IN UPDATE installation SET status='suspended',version=version+1
        WHERE (org_id=tenant OR user_id=uid) AND status<>'suspended' RETURNING * LOOP
        trace:=gen_random_uuid();
        evidence:=gen_random_uuid();
        FOR repo IN UPDATE repository SET verification='suspended',version=version+1
            WHERE installation_id=inst.id AND verification='verified' RETURNING * LOOP
            UPDATE repository_grant SET revoked_at=now(),version=version+1 WHERE repo_id=repo.id AND revoked_at IS NULL;
            PERFORM identity_event('repository.changed.v1',repo.id,repo.version,trace,5);
        END LOOP;
        INSERT INTO audit_event(id,org_id,actor_kind,action,resource_key,correlation,outcome,metadata)
            VALUES(evidence,inst.org_id,'SYSTEM','installation.suspend','installation:'||inst.id,trace,'SUCCESS','{"source":"INTERNAL"}');
        PERFORM identity_event('audit.recorded.v1',evidence,1,trace,5);
        PERFORM identity_event('installation.changed.v1',inst.id,inst.version,trace,5);
    END LOOP;
    RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION github_restrict() FROM PUBLIC;
CREATE TRIGGER github_org_loss AFTER UPDATE OF verification ON organization
    FOR EACH ROW WHEN (NEW.verification='restricted') EXECUTE FUNCTION github_restrict();
CREATE TRIGGER github_account_loss AFTER UPDATE OF status ON account
    FOR EACH ROW WHEN (NEW.status IN ('restricted','closed')) EXECUTE FUNCTION github_restrict();
CREATE TRIGGER github_role_loss AFTER UPDATE OF revoked_at ON user_role
    FOR EACH ROW WHEN (NEW.role_name='Company' AND NEW.revoked_at IS NOT NULL) EXECUTE FUNCTION github_restrict();

CREATE FUNCTION github_route(proof text,provider_id bigint,resource bigint,expected_owner bigint) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(proof);
    RETURN EXISTS(SELECT FROM installation i WHERE i.github_id=provider_id AND i.owner_subject=expected_owner
        AND (resource=0 OR EXISTS(SELECT FROM repository r WHERE r.installation_id=i.id AND r.github_id=resource)));
END $$;

CREATE FUNCTION github_due(proof text) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE provider_id bigint;
BEGIN
    PERFORM identity_guard(proof);
    UPDATE installation SET next_sync=now()+interval '2 minutes'
        WHERE id=(SELECT id FROM installation WHERE status='active' AND next_sync<=now()
            ORDER BY next_sync LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING github_id INTO provider_id;
    RETURN provider_id;
END $$;
DO $$
DECLARE fn regprocedure;
BEGIN
    FOR fn IN SELECT oid::regprocedure FROM pg_proc WHERE pronamespace='mergebase'::regnamespace
        AND proname IN ('github_public','github_plan','github_apply','github_sequence','github_receive',
                        'github_claim','github_finish','github_due','github_route') LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn);
        EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn,current_database()||'_app');
    END LOOP;
END $$;
