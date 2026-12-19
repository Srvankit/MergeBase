SET LOCAL lock_timeout='3s';

CREATE FUNCTION ops_guard(proof text) RETURNS void LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF encode(sha256(convert_to(proof,'UTF8')),'hex') IS DISTINCT FROM '${operatorDigest}' THEN
        RAISE EXCEPTION 'Operator capability required' USING ERRCODE='42501';
    END IF;
END $$;

CREATE FUNCTION ops_staff(proof text, staff_subject text, enrollment uuid)
RETURNS TABLE(uid uuid,epoch bigint,role_label text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM mergebase.ops_guard(proof);
    RETURN QUERY SELECT id,version,grants->>0 FROM mergebase.operator
        WHERE NOT disabled AND subject=staff_subject AND credential_id=enrollment FOR UPDATE;
END $$;

-- Always lock the authority before the session. Recheck real time after waits.
CREATE FUNCTION ops_live(proof text, token_hash text, touch boolean)
RETURNS TABLE(uid uuid,sid uuid,epoch bigint,role_label text,mfa timestamptz,deadline timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE instant timestamptz;
BEGIN
    PERFORM mergebase.ops_guard(proof);
    SELECT o.id,o.version,o.grants->>0 INTO uid,epoch,role_label
    FROM mergebase.operator o JOIN mergebase.operator_session s ON o.id=s.operator_id
    WHERE s.digest=token_hash AND s.mfa_at IS NOT NULL AND s.revoked_at IS NULL AND NOT o.disabled
    FOR UPDATE OF o;
    IF NOT FOUND THEN RETURN; END IF;
    SELECT id,mfa_at,expires_at INTO sid,mfa,deadline FROM mergebase.operator_session
    WHERE digest=token_hash AND authority_version=epoch AND operator_id=uid AND mfa_at IS NOT NULL
      AND revoked_at IS NULL FOR UPDATE;
    instant:=clock_timestamp();
    IF NOT FOUND OR NOT mergebase.session_live(deadline,instant) THEN RETURN; END IF;
    IF touch THEN
        UPDATE mergebase.operator_session SET last_seen=instant,
            expires_at=least(absolute_end,instant+interval '5 minutes')
        WHERE id=sid AND last_seen<=instant-interval '30 seconds';
        SELECT expires_at INTO deadline FROM mergebase.operator_session WHERE id=sid;
    END IF;
    RETURN NEXT;
END $$;

-- A retry may recover the same live challenge, never an authenticated secret.
CREATE FUNCTION ops_challenge(proof text, uid uuid, epoch bigint, cid uuid, nonce_hash text,
                              previous text, create_new boolean)
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE parent uuid; deadline timestamptz;
BEGIN
    PERFORM mergebase.ops_guard(proof);
    PERFORM FROM mergebase.operator WHERE id=uid AND version=epoch AND NOT disabled FOR UPDATE;
    IF NOT FOUND THEN RETURN NULL; END IF;
    IF previous IS NOT NULL THEN
        SELECT s.sid INTO parent FROM mergebase.ops_live(proof,previous,false) s WHERE s.uid=ops_challenge.uid;
        IF NOT FOUND THEN RETURN NULL; END IF;
    END IF;
    IF create_new THEN
        INSERT INTO mergebase.operator_session(id,operator_id,authority_version,digest,expires_at,absolute_end,predecessor)
        VALUES(cid,uid,epoch,nonce_hash,now()+interval '2 minutes',now()+interval '2 minutes',parent);
    END IF;
    SELECT expires_at INTO deadline FROM mergebase.operator_session
    WHERE id=cid AND digest=nonce_hash AND operator_id=uid AND authority_version=epoch
      AND mfa_at IS NULL AND revoked_at IS NULL AND expires_at>clock_timestamp()
      AND predecessor IS NOT DISTINCT FROM parent;
    RETURN deadline;
END $$;

-- Reserve only after both proofs validate. Later transaction failures leave the proof spent.
CREATE FUNCTION ops_reserve(proof text, uid uuid, epoch bigint, cid uuid, nonce_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM mergebase.ops_guard(proof);
    PERFORM FROM mergebase.operator WHERE id=uid AND version=epoch AND NOT disabled FOR UPDATE;
    IF NOT FOUND THEN RETURN false; END IF;
    UPDATE mergebase.operator_session SET revoked_at=clock_timestamp(),version=version+1
    WHERE id=cid AND digest=nonce_hash AND operator_id=uid AND authority_version=epoch
          AND mfa_at IS NULL AND revoked_at IS NULL AND expires_at>clock_timestamp();
    RETURN FOUND;
END $$;

CREATE FUNCTION ops_issue(proof text, uid uuid, epoch bigint, cid uuid, previous text,
                          fresh text, verified timestamptz, freshness integer, proof_deadline timestamptz)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE parent uuid; issued uuid; instant timestamptz; absolute_limit timestamptz;
BEGIN
    PERFORM mergebase.ops_guard(proof);
    PERFORM FROM mergebase.operator WHERE id=uid AND version=epoch AND NOT disabled FOR UPDATE;
    IF NOT FOUND OR freshness IS NULL OR freshness NOT BETWEEN 30 AND 300 THEN RETURN NULL; END IF;
    IF previous IS NOT NULL THEN
        SELECT s.sid INTO parent FROM mergebase.ops_live(proof,previous,false) s WHERE s.uid=ops_issue.uid;
        IF NOT FOUND THEN RETURN NULL; END IF;
    END IF;
    instant:=clock_timestamp();
    IF proof_deadline IS NULL OR proof_deadline<=instant THEN RETURN NULL; END IF;
    IF verified IS NULL OR verified>instant OR verified<=instant-make_interval(secs=>freshness) THEN RETURN NULL; END IF;
    UPDATE mergebase.operator_session SET exchanged=true,version=version+1
    WHERE id=cid AND operator_id=uid AND authority_version=epoch AND NOT exchanged
      AND revoked_at IS NOT NULL AND mfa_at IS NULL AND expires_at>instant
      AND verified>=date_trunc('second',created_at) AND predecessor IS NOT DISTINCT FROM parent;
    IF NOT FOUND THEN RETURN NULL; END IF;
    absolute_limit:=instant+interval '15 minutes';
    IF parent IS NOT NULL THEN
        UPDATE mergebase.operator_session SET revoked_at=instant,version=version+1
        WHERE id=parent AND revoked_at IS NULL AND expires_at>instant RETURNING absolute_end INTO absolute_limit;
        IF NOT FOUND THEN RETURN NULL; END IF;
    END IF;
    INSERT INTO mergebase.operator_session(operator_id,authority_version,digest,mfa_at,last_seen,expires_at,absolute_end)
    VALUES(uid,epoch,fresh,verified,instant,least(absolute_limit,instant+interval '5 minutes'),absolute_limit)
    RETURNING id INTO issued;
    RETURN issued;
END $$;

CREATE FUNCTION ops_exit(proof text, token_hash text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE current_id uuid;
BEGIN
    SELECT sid INTO current_id FROM mergebase.ops_live(proof,token_hash,false);
    IF NOT FOUND THEN RETURN false; END IF;
    UPDATE mergebase.operator_session SET revoked_at=clock_timestamp(),version=version+1
        WHERE id=current_id AND revoked_at IS NULL;
    RETURN FOUND;
END $$;

DO $$
DECLARE fn regprocedure;
BEGIN
    REVOKE ALL ON FUNCTION ops_guard(text) FROM PUBLIC;
    FOR fn IN SELECT oid::regprocedure FROM pg_proc WHERE pronamespace='mergebase'::regnamespace
        AND proname IN ('ops_staff','ops_live','ops_challenge','ops_reserve','ops_issue','ops_exit')
    LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn);
        EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn,current_database()||'_app');
    END LOOP;
END $$;
