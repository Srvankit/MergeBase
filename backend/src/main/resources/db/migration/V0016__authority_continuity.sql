SET LOCAL lock_timeout='3s';

-- Start tracking now. No V15 decision proves an uninterrupted period.
ALTER TABLE repository_grant ADD COLUMN authority_period uuid NOT NULL DEFAULT gen_random_uuid(),
    ADD COLUMN uncertain boolean NOT NULL DEFAULT false;
ALTER TABLE maintainer_consent ADD COLUMN authority_period uuid;

CREATE FUNCTION advance_authority() RETURNS trigger LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF (OLD.repo_id,OLD.user_id,OLD.capability,OLD.id) IS DISTINCT FROM
       (NEW.repo_id,NEW.user_id,NEW.capability,NEW.id) THEN RAISE EXCEPTION 'Immutable authority identity'; END IF;
    IF (OLD.revoked_at IS NULL)<>(NEW.revoked_at IS NULL) THEN
        NEW.authority_period:=gen_random_uuid();
    ELSE
        NEW.authority_period:=OLD.authority_period;
    END IF;
    IF NEW.checked_at>OLD.checked_at AND NEW.revoked_at IS NULL THEN NEW.uncertain:=false; END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER grant_period BEFORE UPDATE ON repository_grant FOR EACH ROW EXECUTE FUNCTION advance_authority();

-- V13 already revokes on suspension. Cover independent removal and opt-out as well.
CREATE FUNCTION interrupt_repository() RETURNS trigger LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    UPDATE repository_grant SET revoked_at=clock_timestamp(),version=version+1
        WHERE repo_id=OLD.id AND revoked_at IS NULL;
    RETURN NEW;
END $$;
CREATE TRIGGER repository_loss AFTER UPDATE ON repository FOR EACH ROW
    WHEN (NEW.opted_out OR NEW.verification IN ('removed','suspended')
          OR OLD.installation_id<>NEW.installation_id OR OLD.github_id<>NEW.github_id)
    EXECUTE FUNCTION interrupt_repository();

-- Fence failed reads against newer snapshots. No new evidence or lifecycle transition.
CREATE FUNCTION github_uncertain(proof text,iid uuid,expected bigint) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(proof);
    PERFORM FROM installation WHERE id=iid AND version=expected AND status='active' FOR UPDATE;
    IF FOUND THEN
        UPDATE repository_grant g SET uncertain=true FROM repository r
          WHERE r.installation_id=iid AND r.id=g.repo_id AND g.revoked_at IS NULL AND NOT g.uncertain;
    END IF;
END $$;
REVOKE ALL ON FUNCTION advance_authority(),interrupt_repository(),github_uncertain(text,uuid,bigint) FROM PUBLIC;
DO $$
BEGIN
    EXECUTE format('GRANT EXECUTE ON FUNCTION github_uncertain(text,uuid,bigint) TO %I',current_database()||'_app');
END $$;

CREATE OR REPLACE FUNCTION governance_list(proof text,uid uuid,sid uuid,kind text,words text,filters text,newest boolean,
    amount integer,off integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE result jsonb;
BEGIN
    IF governance_role(proof,uid,sid)<>'Funder' OR amount IS NULL OR amount NOT BETWEEN 1 AND 101
        OR off IS NULL OR off<0 THEN RAISE EXCEPTION 'Invalid page'; END IF;
    WITH owned AS (
        SELECT d.id,d.created_at,d.version,d.issue_id,NULL::uuid repo,d.partial_spec->>'title' title,d.step::text facet
            FROM draft d WHERE kind='drafts' AND owner_id=uid AND NOT discarded
        UNION ALL
        SELECT p.id,p.created_at,p.version,p.issue_id,p.repo_id,s.title,p.status FROM proposal p
            JOIN specification s ON s.proposal_id=p.id WHERE kind='proposals' AND sponsor_id=uid
    ), visible AS MATERIALIZED (
        SELECT x.* FROM owned x JOIN issue i ON i.id=x.issue_id JOIN github_public() r ON r.id=i.repo_id
        WHERE NOT EXISTS (SELECT FROM repository_grant g WHERE g.repo_id=r.id AND g.uncertain AND g.revoked_at IS NULL)
            AND i.status='open' AND (x.repo IS NULL OR x.repo=r.id)
    ), page AS (
        SELECT v.id,row_number() OVER (ORDER BY CASE WHEN newest THEN created_at END DESC,
            CASE WHEN newest THEN id END DESC,created_at,id) n FROM visible v
        WHERE (filters IS NULL OR facet=ANY(string_to_array(filters,',')))
          AND NOT EXISTS(SELECT FROM unnest(string_to_array(lower(words),' ')) w
            WHERE strpos(lower(coalesce(v.title,'')),w)=0)
        ORDER BY n LIMIT amount OFFSET off
    )
    SELECT jsonb_build_object('revision',(SELECT encode(sha256(convert_to(coalesce(
        string_agg(id||':'||version,',' ORDER BY id),''),'UTF8')),'hex') FROM visible),
        'items',coalesce(jsonb_agg(CASE WHEN kind='drafts' THEN draft_view(d) ELSE proposal_view(p,s) END ORDER BY page.n),'[]'))
        INTO result FROM page LEFT JOIN draft d ON d.id=page.id AND kind='drafts'
        LEFT JOIN proposal p ON p.id=page.id AND kind='proposals' LEFT JOIN specification s ON s.proposal_id=p.id;
    RETURN result;
END $$;

CREATE OR REPLACE FUNCTION governance(proof text,uid uuid,sid uuid,op text,target uuid,input jsonb,result_id uuid,trace uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE actor text; ticket uuid; repo uuid; inst uuid; authority repository_grant;
    p proposal; s specification; d draft; c maintainer_consent; t jsonb; verdict text; response jsonb;
BEGIN
    actor:=governance_role(proof,uid,sid);
    IF op='review' OR op='decide' THEN
        SELECT * INTO p FROM proposal WHERE id=target FOR UPDATE;
        IF NOT FOUND THEN RETURN '{"error":404}'; END IF;
        IF actor='Funder' AND (op='decide' OR p.sponsor_id<>uid) OR actor='Maintainer' AND p.sponsor_id=uid
            THEN RETURN '{"error":403}'; END IF;
        ticket:=p.issue_id;
    ELSIF actor<>'Funder' THEN RETURN '{"error":403}';
    ELSIF op IN ('edit','discard','saved','discarded') THEN
        SELECT * INTO d FROM draft WHERE id=target AND owner_id=uid FOR UPDATE;
        IF NOT FOUND THEN RETURN '{"error":404}'; END IF;
        ticket:=d.issue_id;
    ELSIF op IN ('create','submit') THEN ticket:=target;
    ELSE RETURN '{"error":400}'; END IF;

    SELECT r.id,i.id INTO repo,inst FROM issue x JOIN repository r ON r.id=x.repo_id
        JOIN installation i ON i.id=r.installation_id JOIN organization o ON o.id=i.org_id
        JOIN membership m ON m.org_id=o.id AND m.user_id=i.user_id
        JOIN account a ON a.id=m.user_id JOIN user_role u ON u.user_id=a.id AND u.role_name='Company'
        WHERE x.id=ticket AND x.status='open' AND (p.id IS NULL OR p.repo_id=r.id) FOR SHARE;
    IF NOT FOUND THEN RETURN '{"error":404}'; END IF;
    SELECT g.* INTO authority FROM repository_grant g JOIN installation i ON i.id=inst AND i.user_id=g.user_id
        WHERE g.repo_id=repo AND g.capability='admin' AND g.revoked_at IS NULL AND NOT g.uncertain
            AND g.checked_at>clock_timestamp()-interval '15 minutes' FOR SHARE OF g;
    IF NOT FOUND OR NOT EXISTS(SELECT FROM github_public() r WHERE r.id=repo) THEN RETURN '{"error":404}'; END IF;
    IF actor='Maintainer' AND authority.user_id<>uid THEN RETURN '{"error":403}'; END IF;

    IF op='saved' THEN
        IF d.discarded THEN RETURN '{"error":410}'; END IF;
        RETURN draft_view(d);
    ELSIF op='discarded' THEN RETURN jsonb_build_object('id',d.id,'version',d.version,'status','discarded');
    ELSIF op IN ('create','edit','discard') THEN
        IF result_id IS NULL THEN RETURN '{}'; END IF;
        IF d.discarded THEN RETURN '{"error":410}'; END IF;
        IF op='create' THEN
            IF (SELECT count(*) FROM draft WHERE owner_id=uid AND NOT discarded)>=20 THEN RETURN '{"error":409}'; END IF;
            INSERT INTO draft(id,owner_id,issue_id,step,partial_spec,terms)
                VALUES(result_id,uid,ticket,(input->>'step')::int,input->'fields',input->'terms');
        ELSIF op='edit' THEN
            IF (input->>'issueId')::uuid<>ticket OR (input->>'version')::bigint<>d.version THEN RETURN '{"error":412}'; END IF;
            UPDATE draft SET step=(input->>'step')::int,partial_spec=input->'fields',terms=input->'terms',
                version=version+1 WHERE id=target;
        ELSE UPDATE draft SET discarded=true,version=version+1 WHERE id=target;
        END IF;
        RETURN '{}';
    ELSIF op='submit' THEN
        IF result_id IS NULL THEN RETURN '{}'; END IF;
        t:=input->'terms';
        INSERT INTO proposal(id,issue_id,repo_id,sponsor_id,status,reward_minor,duration_days,mode,capacity)
            VALUES(result_id,ticket,repo,uid,'submitted',(t->>'rewardMinor')::bigint,(t->>'durationDays')::int,
                CASE t->>'mode' WHEN 'open-race' THEN 'open' WHEN 'limited-competition' THEN 'limited'
                    WHEN 'exclusive-assignment' THEN 'exclusive' END,(t->>'slots')::int);
        INSERT INTO specification(proposal_id,edition,title,requirements,policy_version)
            VALUES(result_id,1,input->'spec'->>'title',(input->'spec')-'title',1);
        PERFORM identity_event('proposal.changed.v1',result_id,1,trace,5);
        RETURN '{}';
    END IF;

    SELECT * INTO STRICT s FROM specification WHERE proposal_id=p.id;
    SELECT * INTO c FROM maintainer_consent WHERE spec_id=s.id
        ORDER BY (decision='Revoked') DESC LIMIT 1;
    IF op='decide' AND result_id IS NOT NULL THEN
        verdict:=input->>'decision';
        IF (input->>'edition')::int<>s.edition THEN RETURN '{"error":412}'; END IF;
        IF NOT ((p.status='submitted' AND verdict IN ('Granted','Denied')) OR
            (p.status='approved' AND verdict='Revoked' AND c.reviewer_id=uid)) THEN RETURN '{"error":410}'; END IF;
        INSERT INTO maintainer_consent(id,spec_id,reviewer_id,decision,summary,findings,grant_id,
            grant_version,grant_checked_at,installation_id,authority_period)
            VALUES(result_id,s.id,uid,verdict,input->>'summary',input->>'findings',authority.id,
                authority.version,authority.checked_at,inst,authority.authority_period);
        UPDATE proposal SET status=CASE verdict WHEN 'Granted' THEN 'approved' WHEN 'Denied' THEN 'denied'
            ELSE 'blocked' END,version=version+1 WHERE id=target RETURNING * INTO p;
        PERFORM identity_event('proposal.changed.v1',p.id,p.version,trace,5);
        PERFORM identity_event('maintainer_consent.changed.v1',result_id,1,trace,5);
        RETURN '{}';
    END IF;
    response:=jsonb_strip_nulls(jsonb_build_object('id',coalesce(c.id,p.id),'state',coalesce(c.decision,'Pending'),
        'version',p.version,'reason',c.summary));
    RETURN jsonb_build_object('decision',response,'submission',proposal_view(p,s),'repositoryId',repo,
        'binding',authority.id||':'||authority.version||':'||authority.authority_period,'currentGrant',coalesce(c.decision='Granted'
          AND p.status='approved' AND c.spec_id=s.id AND c.reviewer_id=authority.user_id
          AND c.reviewer_id<>p.sponsor_id AND c.grant_id=authority.id AND c.installation_id=inst
          AND c.authority_period=authority.authority_period
          AND EXISTS (SELECT FROM user_role WHERE user_id=c.reviewer_id AND role_name='Maintainer' AND revoked_at IS NULL)
          AND EXISTS (SELECT FROM account a JOIN user_role u ON u.user_id=a.id WHERE a.id=p.sponsor_id
              AND a.status='active' AND u.role_name='Funder' AND u.revoked_at IS NULL),false));
END $$;
