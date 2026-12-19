SET LOCAL lock_timeout='3s';

-- Internal administration uses the migration owner only. No application grant.
CREATE FUNCTION company_evidence(evidence uuid,tenant uuid,actor uuid,action_name text,
                                 kind text,resource uuid,revision bigint,trace uuid)
RETURNS void LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    INSERT INTO mergebase.audit_event(id,user_id,org_id,actor_kind,action,resource_key,correlation,outcome,metadata)
    VALUES(evidence,actor,tenant,CASE WHEN actor IS NULL THEN 'SYSTEM' ELSE 'USER' END,
           action_name,kind||':'||resource,trace,'SUCCESS','{"source":"INTERNAL"}');
    PERFORM mergebase.identity_event('audit.recorded.v1',evidence,1,trace,5);
    PERFORM mergebase.identity_event(kind||'.changed.v1',resource,revision,trace,5);
END $$;

-- An authorized internal caller supplies the session reference resolved by B02.
-- The account comes from the live session, never from a profile or organization input.
CREATE FUNCTION provision_company(sid uuid,handle text,title text,command_key uuid,trace uuid)
RETURNS uuid LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE uid uuid; tenant uuid:=gen_random_uuid(); seat_id uuid; fingerprint text; prior record;
BEGIN
    IF current_user<>current_database()||'_owner' OR trace IS NULL THEN
        RAISE EXCEPTION 'Owner required' USING ERRCODE='42501';
    END IF;
    SELECT a.id INTO uid FROM mergebase.account a JOIN mergebase.browser_session s ON s.user_id=a.id
        WHERE s.id=sid AND a.status='active' FOR UPDATE OF a;
    PERFORM FROM mergebase.browser_session s JOIN mergebase.user_role r
        ON r.user_id=s.user_id AND r.role_name=s.active_role
        WHERE s.id=sid AND s.user_id=uid AND s.revoked_at IS NULL AND s.active_role='Company'
        AND r.revoked_at IS NULL AND s.expires_at>clock_timestamp() FOR UPDATE OF s,r;
    IF NOT FOUND THEN RAISE EXCEPTION 'Active Company participant required' USING ERRCODE='42501'; END IF;
    fingerprint:='v1:'||encode(sha256(convert_to(jsonb_build_array(handle,title)::text,'UTF8')),'hex');
    SELECT id,request_digest INTO prior FROM mergebase.command_receipt WHERE principal='USER:'||uid||':null'
        AND operation='company.create:account:'||uid AND idem_key=command_key;
    IF FOUND THEN
        IF prior.request_digest<>fingerprint OR NOT EXISTS (
            SELECT FROM mergebase.organization o JOIN mergebase.membership m ON m.org_id=o.id
            WHERE o.id=prior.id AND m.user_id=uid AND m.active AND m.seat='owner' AND o.verification<>'restricted'
            FOR UPDATE OF o) THEN RAISE EXCEPTION 'Unavailable command'; END IF;
        IF NOT EXISTS (SELECT FROM mergebase.browser_session WHERE id=sid AND expires_at>clock_timestamp())
            THEN RAISE EXCEPTION 'Session expired' USING ERRCODE='42501'; END IF;
        RETURN prior.id;
    END IF;
    INSERT INTO mergebase.command_receipt(id,principal,operation,idem_key,request_digest,result_ref)
        VALUES(tenant,'USER:'||uid||':null','company.create:account:'||uid,command_key,fingerprint,tenant::text);
    INSERT INTO mergebase.organization(id,slug,label,profile) VALUES(tenant,handle,title,
        jsonb_build_object('name',title,'industry','','size','','region','','technology','','goals','','sponsorship',''));
    INSERT INTO mergebase.membership(org_id,user_id,seat,active)
        VALUES(tenant,uid,'owner',true) RETURNING id INTO seat_id;
    PERFORM mergebase.company_evidence(tenant,tenant,uid,'company.create','organization',tenant,1,trace);
    PERFORM mergebase.company_evidence(gen_random_uuid(),tenant,uid,'membership.owner','membership',seat_id,1,trace);
    -- Account, role and session stay locked, but wall time advances during unique-index waits.
    IF NOT EXISTS (SELECT FROM mergebase.browser_session WHERE id=sid AND expires_at>clock_timestamp())
        THEN RAISE EXCEPTION 'Session expired' USING ERRCODE='42501'; END IF;
    RETURN tenant;
END $$;

-- Compare-and-set maintenance commands. For enroll, target is the account.
-- For role, restore and remove it is a membership within this organization.
CREATE FUNCTION manage_company(task text,tenant uuid,target_id uuid,choice text,expected bigint,trace uuid)
RETURNS uuid LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE company mergebase.organization; member mergebase.membership;
BEGIN
    IF current_user<>current_database()||'_owner' OR trace IS NULL THEN
        RAISE EXCEPTION 'Owner required' USING ERRCODE='42501';
    END IF;
    IF task IN ('enroll','role','restore') THEN
        PERFORM FROM mergebase.account a JOIN mergebase.user_role r ON r.user_id=a.id
            WHERE a.id=CASE WHEN task='enroll' THEN target_id ELSE
                (SELECT user_id FROM mergebase.membership WHERE org_id=tenant AND id=target_id) END
            AND a.status='active' AND r.role_name='Company' AND r.revoked_at IS NULL FOR UPDATE OF a,r;
        IF NOT FOUND THEN RAISE EXCEPTION 'Eligible account required'; END IF;
    END IF;
    SELECT * INTO company FROM mergebase.organization WHERE id=tenant FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Unavailable organization'; END IF;
    IF task='verification' AND target_id IS NULL AND company.version=expected AND company.verification<>choice THEN
        UPDATE mergebase.organization SET verification=choice WHERE id=tenant RETURNING * INTO company;
        PERFORM mergebase.company_evidence(gen_random_uuid(),tenant,NULL,'company.'||choice,'organization',
            tenant,company.version,trace);
        RETURN tenant;
    END IF;
    IF company.verification='restricted' AND task<>'remove' THEN RAISE EXCEPTION 'Restricted'; END IF;
    IF task='enroll' AND expected=0 AND choice IN ('recruiter','viewer') THEN
        INSERT INTO mergebase.membership(org_id,user_id,seat,active)
            VALUES(tenant,target_id,choice,true) RETURNING * INTO member;
    ELSE
        SELECT * INTO member FROM mergebase.membership WHERE org_id=tenant AND id=target_id
            AND version=expected AND seat<>'owner' FOR UPDATE;
        IF NOT FOUND THEN RAISE EXCEPTION 'Unavailable seat'; END IF;
        IF task='remove' AND member.active AND choice IS NULL THEN
            UPDATE mergebase.membership SET active=false WHERE org_id=tenant AND id=target_id RETURNING * INTO member;
        ELSIF ((task='role' AND member.active AND member.seat<>choice) OR (task='restore' AND NOT member.active))
                AND choice IN ('viewer','recruiter') THEN
            UPDATE mergebase.membership SET seat=choice,active=true WHERE org_id=tenant AND id=target_id RETURNING * INTO member;
        ELSE RAISE EXCEPTION 'Invalid change';
        END IF;
    END IF;
    PERFORM mergebase.company_evidence(gen_random_uuid(),tenant,NULL,'membership.'||task,'membership',
        member.id,member.version,trace);
    RETURN member.id;
END $$;
REVOKE ALL ON FUNCTION provision_company(uuid,text,text,uuid,uuid),
    manage_company(text,uuid,uuid,text,bigint,uuid),company_evidence(uuid,uuid,uuid,text,text,uuid,bigint,uuid) FROM PUBLIC;
