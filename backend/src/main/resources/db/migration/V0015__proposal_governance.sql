SET LOCAL lock_timeout='3s';

CREATE TABLE draft (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    owner_id uuid NOT NULL REFERENCES account,
    issue_id uuid NOT NULL REFERENCES issue,
    step integer NOT NULL CHECK(step BETWEEN 1 AND 7),
    partial_spec jsonb NOT NULL CHECK(jsonb_typeof(partial_spec)='object'),
    terms jsonb CHECK(jsonb_typeof(terms)='object'),
    discarded boolean NOT NULL DEFAULT false
);
CREATE INDEX draft_owner ON draft(owner_id,created_at,id) WHERE NOT discarded;
CREATE TABLE proposal (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    issue_id uuid NOT NULL REFERENCES issue,
    repo_id uuid NOT NULL REFERENCES repository,
    sponsor_id uuid NOT NULL REFERENCES account,
    status text NOT NULL CHECK(status IN ('submitted','approved','denied','blocked')),
    reward_minor bigint NOT NULL CHECK(reward_minor BETWEEN 2500 AND 500000),
    duration_days integer NOT NULL CHECK(duration_days BETWEEN 3 AND 90),
    mode text NOT NULL,
    capacity integer NOT NULL,
    UNIQUE(id,issue_id),
    CHECK((mode='exclusive' AND capacity=1) OR (mode='limited' AND capacity BETWEEN 2 AND 5)
        OR (mode='open' AND capacity=0))
);
CREATE UNIQUE INDEX sponsor_outstanding ON proposal(sponsor_id,issue_id) WHERE status IN ('submitted','approved');
CREATE INDEX sponsor_history ON proposal(sponsor_id,created_at,id);

CREATE TABLE specification (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    proposal_id uuid NOT NULL REFERENCES proposal,
    edition integer NOT NULL CHECK(edition=1),
    title text NOT NULL CHECK(char_length(btrim(title)) BETWEEN 10 AND 150),
    requirements jsonb NOT NULL CHECK(jsonb_typeof(requirements)='object'),
    policy_version integer NOT NULL CHECK(policy_version=1),
    UNIQUE(proposal_id,edition), UNIQUE(id,proposal_id)
);
CREATE TABLE maintainer_consent (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    spec_id uuid NOT NULL REFERENCES specification,
    reviewer_id uuid NOT NULL REFERENCES account,
    decision text NOT NULL CHECK(decision IN ('Granted','Denied','Revoked')),
    decided_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    summary text NOT NULL CHECK(length(btrim(summary)) BETWEEN 1 AND 2000),
    findings text NOT NULL CHECK(length(btrim(findings)) BETWEEN 1 AND 2000),
    grant_id uuid NOT NULL REFERENCES repository_grant,
    grant_version bigint NOT NULL CHECK(grant_version>0),
    grant_checked_at timestamptz NOT NULL,
    installation_id uuid NOT NULL REFERENCES installation,
    UNIQUE(spec_id,decision)
);
CREATE UNIQUE INDEX one_review ON maintainer_consent(spec_id) WHERE decision<>'Revoked';
REVOKE ALL ON draft,proposal,specification,maintainer_consent FROM PUBLIC;

CREATE FUNCTION frozen_governance() RETURNS trigger LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF TG_TABLE_NAME='proposal' AND TG_OP='UPDATE' THEN
        IF (to_jsonb(NEW)-ARRAY['version','status'])=(to_jsonb(OLD)-ARRAY['version','status'])
           AND NEW.version=OLD.version+1 AND ((OLD.status='submitted' AND NEW.status IN ('approved','denied'))
             OR (OLD.status='approved' AND NEW.status='blocked')) THEN RETURN NEW; END IF;
    END IF;
    RAISE EXCEPTION 'Immutable governance evidence' USING ERRCODE='23514';
END $$;
CREATE TRIGGER frozen_terms BEFORE UPDATE OR DELETE ON proposal FOR EACH ROW EXECUTE FUNCTION frozen_governance();
CREATE TRIGGER frozen_spec BEFORE UPDATE OR DELETE ON specification FOR EACH ROW EXECUTE FUNCTION frozen_governance();
CREATE TRIGGER frozen_decision BEFORE UPDATE OR DELETE ON maintainer_consent FOR EACH ROW EXECUTE FUNCTION frozen_governance();

ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('audit.recorded.v1','account.changed.v1','session.revoked.v1',
        'organization.changed.v1','membership.changed.v1','installation.changed.v1','repository.changed.v1','issue.synced.v1','learning.progress.v1',
        'proposal.changed.v1','maintainer_consent.changed.v1'));

CREATE OR REPLACE FUNCTION verify_audit_reference() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.event_type='audit.recorded.v1' THEN
        IF EXISTS (SELECT FROM mergebase.audit_event a
            WHERE a.id=NEW.aggregate_key::uuid AND a.version=NEW.aggregate_version
            AND a.correlation=(NEW.envelope->>'correlationId')::uuid AND a.created_at=NEW.created_at)
        THEN RETURN NEW; END IF;
    ELSIF current_user=current_database()||'_owner' THEN
        IF NEW.event_type='proposal.changed.v1' AND EXISTS
            (SELECT FROM proposal WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='maintainer_consent.changed.v1' AND EXISTS
            (SELECT FROM maintainer_consent WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='learning.progress.v1' AND EXISTS
           (SELECT FROM mergebase.progress WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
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

CREATE FUNCTION governance_role(proof text,uid uuid,sid uuid) RETURNS text LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE selected text;
BEGIN
    PERFORM identity_guard(proof);
    SELECT s.active_role INTO selected FROM browser_session s JOIN account a ON a.id=s.user_id
      JOIN user_role u ON u.user_id=a.id AND u.role_name=s.active_role
      WHERE s.id=sid AND a.id=uid AND a.status='active' AND u.revoked_at IS NULL
        AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp() AND s.absolute_end>clock_timestamp()
        AND s.active_role IN ('Funder','Maintainer') FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Missing authority' USING ERRCODE='42501'; END IF;
    RETURN selected;
END $$;

CREATE FUNCTION draft_view(d draft) RETURNS jsonb LANGUAGE sql IMMUTABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT jsonb_strip_nulls(jsonb_build_object('id',d.id,'issueId',d.issue_id,'version',d.version,
        'step',d.step,'fields',d.partial_spec,'terms',d.terms))
$$;
CREATE FUNCTION proposal_view(p proposal,s specification) RETURNS jsonb LANGUAGE sql IMMUTABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT jsonb_build_object('id',p.id,'version',p.version,'status',p.status,'edition',s.edition,
        'specificationId',s.id,'proposal',jsonb_build_object('issueId',p.issue_id,
            'spec',s.requirements||jsonb_build_object('title',s.title,'edition',s.edition),
            'terms',jsonb_build_object('mode',CASE p.mode WHEN 'open' THEN 'open-race'
                WHEN 'exclusive' THEN 'exclusive-assignment' ELSE 'limited-competition' END,
                'slots',p.capacity,'rewardMinor',p.reward_minor,'durationDays',p.duration_days)))
$$;

CREATE FUNCTION governance_list(proof text,uid uuid,sid uuid,kind text,words text,filters text,newest boolean,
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
        WHERE i.status='open' AND (x.repo IS NULL OR x.repo=r.id)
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

-- Each command calls this with a null result ID to authorize before the receipt,
-- then with a server-generated reference inside the same transaction.
CREATE FUNCTION governance(proof text,uid uuid,sid uuid,op text,target uuid,input jsonb,result_id uuid,trace uuid)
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
        WHERE g.repo_id=repo AND g.capability='admin' AND g.revoked_at IS NULL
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
            grant_version,grant_checked_at,installation_id)
            VALUES(result_id,s.id,uid,verdict,input->>'summary',input->>'findings',authority.id,
                authority.version,authority.checked_at,inst);
        UPDATE proposal SET status=CASE verdict WHEN 'Granted' THEN 'approved' WHEN 'Denied' THEN 'denied'
            ELSE 'blocked' END,version=version+1 WHERE id=target RETURNING * INTO p;
        PERFORM identity_event('proposal.changed.v1',p.id,p.version,trace,5);
        PERFORM identity_event('maintainer_consent.changed.v1',result_id,1,trace,5);
        RETURN '{}';
    END IF;
    response:=jsonb_strip_nulls(jsonb_build_object('id',coalesce(c.id,p.id),'state',coalesce(c.decision,'Pending'),
        'version',p.version,'reason',c.summary));
    RETURN jsonb_build_object('decision',response,'submission',proposal_view(p,s),'repositoryId',repo,
        'binding',authority.id||':'||authority.version,'currentGrant',coalesce(c.decision='Granted'
          AND c.grant_id=authority.id AND c.grant_version=authority.version AND c.installation_id=inst,false));
END $$;

DO $$
DECLARE fn regprocedure;
BEGIN
    FOR fn IN SELECT oid::regprocedure FROM pg_proc WHERE pronamespace='mergebase'::regnamespace
        AND proname IN ('governance','governance_list') LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn);
        EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn,current_database()||'_app');
    END LOOP;
END $$;
