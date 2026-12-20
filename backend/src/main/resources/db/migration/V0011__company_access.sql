SET LOCAL lock_timeout='3s';

ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('audit.recorded.v1','account.changed.v1','session.revoked.v1',
        'organization.changed.v1','membership.changed.v1'));

CREATE OR REPLACE FUNCTION verify_audit_reference() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.event_type='audit.recorded.v1' THEN
        IF EXISTS (SELECT FROM mergebase.audit_event a
            WHERE a.id=NEW.aggregate_key::uuid AND a.version=NEW.aggregate_version
            AND a.correlation=(NEW.envelope->>'correlationId')::uuid AND a.created_at=NEW.created_at)
        THEN RETURN NEW; END IF;
    ELSIF current_user=current_database()||'_owner' THEN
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

CREATE FUNCTION public_company(handle text) RETURNS TABLE(body jsonb,rev bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT profile||jsonb_build_object('published',true),version FROM mergebase.organization
    WHERE slug=handle AND published AND verification<>'restricted'
$$;

-- Called inside the B02 account/session transaction. Recheck the grant after tenant lock waits.
CREATE FUNCTION company_subject(proof text,uid uuid,sid uuid) RETURNS void
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM mergebase.identity_guard(proof);
    IF NOT EXISTS (SELECT FROM mergebase.browser_session s JOIN mergebase.account a ON a.id=s.user_id
        JOIN mergebase.user_role r ON r.user_id=a.id AND r.role_name=s.active_role
        WHERE s.id=sid AND a.id=uid AND a.status='active' AND r.role_name='Company' AND r.revoked_at IS NULL
        AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp()) THEN
        RAISE EXCEPTION 'Company session required' USING ERRCODE='42501';
    END IF;
END $$;

CREATE FUNCTION company_snapshot(proof text,uid uuid,sid uuid) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM mergebase.company_subject(proof,uid,sid);
    RETURN (SELECT encode(sha256(convert_to(uid::text||':'||coalesce(string_agg(
        o.id::text||':'||o.version||':'||m.version||':'||
        (SELECT sum(s.version) FROM mergebase.membership s WHERE s.org_id=o.id),',' ORDER BY o.id),''),'UTF8')),'hex')
        FROM mergebase.membership m JOIN mergebase.organization o ON o.id=m.org_id
        WHERE m.user_id=uid AND m.active AND o.verification<>'restricted');
END $$;

CREATE FUNCTION company_page(proof text,uid uuid,sid uuid,terms text,roles text,states text,
                             newest boolean,skip_rows integer,page_size integer)
RETURNS TABLE(org uuid,label text,seat_role text,state text,body jsonb,roster text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM mergebase.company_subject(proof,uid,sid);
    IF page_size IS NULL OR page_size NOT BETWEEN 1 AND 101 OR skip_rows IS NULL OR skip_rows<0
        OR length(terms)>512 OR length(roles)>512 OR length(states)>512 THEN
        RAISE EXCEPTION 'Invalid page';
    END IF;
    RETURN QUERY SELECT o.id,o.label,m.seat,o.verification,
        o.profile||jsonb_build_object('published',o.published),
        (SELECT CASE WHEN count(*)<=100 THEN string_agg(s.seat,',' ORDER BY s.seat) END
          FROM mergebase.membership s WHERE s.org_id=o.id AND s.active)
    FROM mergebase.membership m JOIN mergebase.organization o ON o.id=m.org_id
    WHERE m.user_id=uid AND m.active AND o.verification<>'restricted'
      AND (roles IS NULL OR m.seat=ANY(string_to_array(roles,',')))
      AND (states IS NULL OR o.verification=ANY(string_to_array(states,',')))
      AND NOT EXISTS (SELECT FROM unnest(string_to_array(lower(terms),' ')) word
          WHERE strpos(lower(normalize(o.label||' '||o.slug||' '||(o.profile->>'name'))),word)=0)
    ORDER BY CASE WHEN newest THEN o.created_at END DESC,CASE WHEN newest THEN o.id END DESC,
             o.created_at,o.id
    LIMIT page_size OFFSET skip_rows;
END $$;

CREATE FUNCTION company_context(proof text,uid uuid,sid uuid,org uuid)
RETURNS TABLE(member_id uuid,revision bigint,seat_role text,state text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM mergebase.company_subject(proof,uid,sid);
    SELECT o.verification INTO state FROM mergebase.organization o JOIN mergebase.membership m ON o.id=m.org_id
        WHERE o.id=org AND o.verification<>'restricted' AND m.user_id=uid AND m.active FOR UPDATE OF o;
    IF NOT FOUND THEN RETURN; END IF;
    SELECT id,version,seat INTO member_id,revision,seat_role FROM mergebase.membership
        WHERE org_id=org AND user_id=uid AND active FOR UPDATE;
    IF NOT FOUND THEN RETURN; END IF;
    PERFORM mergebase.company_subject(proof,uid,sid);
    RETURN NEXT;
END $$;

CREATE FUNCTION company_owner(proof text,uid uuid,sid uuid,org uuid) RETURNS boolean
LANGUAGE sql SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT EXISTS(SELECT FROM mergebase.company_context(proof,uid,sid,org) WHERE seat_role='owner')
$$;
REVOKE ALL ON FUNCTION company_owner(text,uuid,uuid,uuid) FROM PUBLIC;

CREATE FUNCTION company_profile(proof text,uid uuid,sid uuid,org uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NOT mergebase.company_owner(proof,uid,sid,org) THEN RAISE EXCEPTION 'Owner required'; END IF;
    RETURN (SELECT profile||jsonb_build_object('published',published) FROM mergebase.organization WHERE id=org);
END $$;

CREATE FUNCTION edit_company(proof text,uid uuid,sid uuid,org uuid,body jsonb,trace uuid,attempt_limit integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE revision bigint;
BEGIN
    IF NOT mergebase.company_owner(proof,uid,sid,org) OR jsonb_typeof(body->'published') IS DISTINCT FROM 'boolean'
        THEN RETURN false; END IF;
    UPDATE mergebase.organization SET profile=body-'published',published=(body->>'published')::boolean
        WHERE id=org RETURNING version INTO revision;
    PERFORM mergebase.identity_event('organization.changed.v1',org,revision,trace,attempt_limit);
    RETURN true;
END $$;

DO $$
DECLARE fn regprocedure;
BEGIN
    FOR fn IN SELECT oid::regprocedure FROM pg_proc WHERE pronamespace='mergebase'::regnamespace
        AND proname IN ('public_company','company_snapshot','company_page','company_context','company_profile','edit_company')
    LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn);
        EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn,current_database()||'_app');
    END LOOP;
END $$;
REVOKE ALL ON FUNCTION company_subject(text,uuid,uuid) FROM PUBLIC;
