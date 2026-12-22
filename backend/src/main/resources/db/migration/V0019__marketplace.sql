SET LOCAL lock_timeout='3s';

ALTER TABLE account ADD COLUMN library_version bigint NOT NULL DEFAULT 1 CHECK(library_version>0),
    ADD COLUMN library_view text NOT NULL DEFAULT 'grid' CHECK(library_view IN ('grid','list'));

CREATE TABLE issue_request (
    id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version=1),
    issue_id uuid NOT NULL REFERENCES issue, requester_id uuid NOT NULL REFERENCES account,
    rationale text NOT NULL CHECK(length(btrim(rationale)) BETWEEN 1 AND 2000),
    impact text NOT NULL CHECK(length(btrim(impact)) BETWEEN 1 AND 2000),
    suggested_minor bigint NOT NULL CHECK(suggested_minor BETWEEN 2500 AND 500000),
    UNIQUE(issue_id,requester_id)
);
CREATE TABLE library_item (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0), user_id uuid NOT NULL REFERENCES account,
    opportunity_key text NOT NULL CHECK(length(opportunity_key) BETWEEN 1 AND 100),
    saved boolean NOT NULL, last_seen timestamptz, UNIQUE(user_id,opportunity_key),
    CHECK(saved OR last_seen IS NOT NULL)
);
REVOKE ALL ON issue_request,library_item FROM PUBLIC;
CREATE INDEX marketplace_requests ON issue_request(requester_id);
CREATE INDEX marketplace_issue_history ON bounty(issue_id);
CREATE INDEX marketplace_proposals ON proposal(issue_id);


ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('audit.recorded.v1','account.changed.v1','session.revoked.v1',
        'organization.changed.v1','membership.changed.v1','installation.changed.v1','repository.changed.v1','issue.synced.v1','learning.progress.v1',
        'proposal.changed.v1','maintainer_consent.changed.v1','funding.changed.v1','bounty.changed.v1',
        'marketplace.request.created.v1','marketplace.library.changed.v1'));

CREATE OR REPLACE FUNCTION verify_audit_reference() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.event_type='audit.recorded.v1' THEN
        IF EXISTS (SELECT FROM mergebase.audit_event a
            WHERE a.id=NEW.aggregate_key::uuid AND a.version=NEW.aggregate_version
            AND a.correlation=(NEW.envelope->>'correlationId')::uuid AND a.created_at=NEW.created_at)
        THEN RETURN NEW; END IF;
    ELSIF current_user=current_database()||'_owner' THEN
        IF NEW.event_type='marketplace.request.created.v1' AND EXISTS
            (SELECT FROM issue_request WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='marketplace.library.changed.v1' AND EXISTS
            (SELECT FROM account WHERE id=NEW.aggregate_key::uuid AND library_version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='funding.changed.v1' AND EXISTS
            (SELECT FROM funding WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='bounty.changed.v1' AND EXISTS
            (SELECT FROM bounty WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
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

CREATE FUNCTION market_member(proof text,uid uuid,sid uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(proof);
    PERFORM FROM account a JOIN browser_session s ON s.user_id=a.id JOIN user_role u
        ON u.user_id=a.id AND u.role_name=s.active_role WHERE a.id=uid AND s.id=sid AND a.status='active'
        AND u.revoked_at IS NULL AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp()
        AND s.absolute_end>clock_timestamp() FOR SHARE;
    RETURN FOUND;
END $$;

-- Keep history out of unpaid discovery. An independently activated successor is evaluated separately.
CREATE FUNCTION market_open(ticket uuid) RETURNS boolean LANGUAGE sql STABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT NOT EXISTS(SELECT FROM bounty WHERE issue_id=ticket)
       AND NOT EXISTS(SELECT FROM webhook_receipt WHERE disputed_issue=ticket)
       AND NOT EXISTS(SELECT FROM proposal p JOIN specification s ON s.proposal_id=p.id JOIN funding f ON f.spec_id=s.id
                      WHERE p.issue_id=ticket AND (f.state<>'failed' OR f.hold_reason='conflict'))
$$;

CREATE FUNCTION market_catalog(wanted text DEFAULT NULL) RETURNS TABLE(item jsonb,listed boolean)
LANGUAGE sql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
WITH accessible AS MATERIALIZED (
    SELECT i.id,i.status,i.title,i.created_at,i.remote_updated,
        jsonb_build_object('repository',jsonb_build_object('id',r.id,'githubId',r.github_id::text,
            'name',r.full_name,'verification','unknown'),'issueId',i.id,'issueNumber',i.issue_no,
            'issueState',i.status,'activity',i.remote_updated,'updated',i.remote_updated,
            'reliability','Unrated','labels','[]'::jsonb) base
    FROM github_public() r JOIN issue i ON i.repo_id=r.id
    WHERE (wanted IS NULL OR wanted IN ('discover-'||i.id,'requested-'||i.id)
        OR i.id=(SELECT issue_id FROM bounty WHERE id=right(wanted,36)::uuid AND wanted LIKE 'funded-%'))
      AND NOT EXISTS(SELECT FROM repository_grant g WHERE g.repo_id=r.id AND g.uncertain AND g.revoked_at IS NULL)
), interested AS (
    SELECT q.issue_id,count(*) n,min(q.created_at) started,max(q.created_at) changed
    FROM issue_request q JOIN account a ON a.id=q.requester_id AND a.status='active'
    WHERE EXISTS(SELECT FROM user_role u WHERE u.user_id=a.id AND u.revoked_at IS NULL)
    GROUP BY q.issue_id
), paid AS (
    SELECT i.*,b.id bid,b.status lifecycle,b.deadline,b.created_at activated,p.mode,p.capacity,
        s.title heading,s.requirements spec,f.reward_minor,
        (b.status<>'active' OR i.status<>'open' OR f.hold_reason IS NOT NULL
            OR EXISTS(SELECT FROM webhook_receipt w WHERE w.disputed_issue=i.id)) restricted
    FROM accessible i JOIN bounty b ON b.issue_id=i.id JOIN proposal p ON p.id=b.proposal_id
        JOIN specification s ON s.id=b.spec_id JOIN funding f ON f.id=b.funding_id AND f.state='confirmed'
        JOIN maintainer_consent mc ON mc.id=f.consent_id AND mc.spec_id=s.id AND mc.decision='Granted'
)
SELECT base||jsonb_build_object('kind','funded','key','funded-'||bid,'bountyId',bid,'created',activated,
    'updated',greatest(activated,remote_updated),'title',heading,'summary',coalesce(spec->>'problem',heading),
    'skills',coalesce(spec->'tech','[]'::jsonb),'language',spec->'language','difficulty',spec->'difficulty',
    'reward',jsonb_build_object('currency','USD','minorUnits',reward_minor),'deadline',deadline,
    'mode',CASE mode WHEN 'open' THEN 'open-race' WHEN 'exclusive' THEN 'exclusive-assignment' ELSE 'limited-competition' END,
    'capacity',nullif(capacity,0),'funding','confirmed','consent','verified','bountyState',lifecycle,
    'availability',CASE WHEN restricted THEN 'Restricted' WHEN deadline<=now() THEN 'Expired' ELSE 'Unknown' END),
    NOT restricted AND deadline>now() FROM paid
UNION ALL
SELECT i.base||jsonb_build_object('kind',k,'key',k||'-'||i.id,'title',i.title,'summary',i.title,
    'skills','[]'::jsonb,'created',coalesce(q.started,i.created_at),'updated',greatest(q.changed,i.remote_updated))
    ||CASE WHEN q.n IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('interest',q.n,'status','Open request') END,true
FROM accessible i LEFT JOIN interested q ON q.issue_id=i.id
CROSS JOIN LATERAL (SELECT CASE WHEN q.n IS NULL THEN 'discover' ELSE 'requested' END k) category
WHERE i.status='open' AND market_open(i.id)
UNION ALL
SELECT jsonb_build_object('key','practice-'||c.id,'kind','practice','title',c.body->>'title',
    'summary',c.body->>'body','objective',c.body->>'body','difficulty',c.body->>'difficulty',
    'skills','[]'::jsonb,'labels','[]'::jsonb,'created',c.created_at,'updated',c.created_at),true
FROM content c WHERE (wanted IS NULL OR wanted='practice-'||c.id) AND c.kind='practice' AND education_visible(c)
    AND NOT EXISTS(SELECT FROM repository_grant g WHERE g.repo_id=c.repo_id AND g.uncertain AND g.revoked_at IS NULL)
$$;

CREATE FUNCTION market_request(proof text,uid uuid,sid uuid,ticket uuid,rid uuid,data jsonb,trace uuid)
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NOT market_member(proof,uid,sid) THEN RETURN 403; END IF;
    -- Mirror refresh locks installation and repository before touching issue rows.
    PERFORM FROM issue i JOIN repository r ON r.id=i.repo_id JOIN installation inst ON inst.id=r.installation_id
        JOIN organization o ON o.id=inst.org_id JOIN repository_grant g ON g.repo_id=r.id AND g.user_id=inst.user_id
        WHERE i.id=ticket FOR SHARE OF inst,r,o,g;
    PERFORM FROM issue WHERE id=ticket FOR UPDATE;
    IF NOT FOUND THEN RETURN 404; END IF;
    PERFORM FROM issue i JOIN github_public() r ON r.id=i.repo_id WHERE i.id=ticket AND i.status='open'
        AND NOT EXISTS(SELECT FROM repository_grant g WHERE g.repo_id=r.id AND g.uncertain AND g.revoked_at IS NULL);
    IF NOT FOUND THEN RETURN 404; END IF;
    IF NOT market_open(ticket) THEN RETURN 409; END IF;
    INSERT INTO issue_request(id,issue_id,requester_id,rationale,impact,suggested_minor)
        VALUES(rid,ticket,uid,data->>'why',data->>'impact',(data->>'suggestedMinor')::bigint)
        ON CONFLICT(issue_id,requester_id) DO NOTHING;
    IF NOT FOUND THEN RETURN 409; END IF;
    PERFORM identity_event('marketplace.request.created.v1',rid,1,trace,5);
    RETURN 200;
END $$;

-- Owner-only keys are opaque references. No inaccessible opportunity metadata is returned.
CREATE FUNCTION market_library(proof text,uid uuid,sid uuid,writing boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE result jsonb;
BEGIN
    PERFORM identity_guard(proof);
    IF writing THEN PERFORM FROM account WHERE id=uid FOR NO KEY UPDATE; END IF;
    IF NOT market_member(proof,uid,sid) THEN RETURN NULL; END IF;
    SELECT jsonb_build_object('version',a.library_version,'view',a.library_view,
        'saved',coalesce(jsonb_agg(l.opportunity_key ORDER BY l.opportunity_key) FILTER(WHERE l.saved),'[]'),
        'recent',coalesce(jsonb_agg(l.opportunity_key ORDER BY l.last_seen DESC) FILTER(WHERE l.last_seen IS NOT NULL),'[]'))
    INTO result FROM account a LEFT JOIN library_item l ON l.user_id=a.id WHERE a.id=uid GROUP BY a.id;
    RETURN result;
END $$;

CREATE FUNCTION market_save(proof text,uid uuid,sid uuid,expected bigint,data jsonb,trace uuid)
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE previous jsonb; revision bigint;
BEGIN
    previous:=market_library(proof,uid,sid,true);
    IF previous IS NULL THEN RETURN 403; END IF;
    IF (previous->>'version')::bigint<>expected THEN RETURN 412; END IF;
    IF previous-'version'=data THEN RETURN 200; END IF;
    IF jsonb_array_length(data->'saved')>240 OR jsonb_array_length(data->'recent')>10 THEN RETURN 422; END IF;
    IF NOT ((previous->'saved') @> (data->'saved') AND (previous->'recent') @> (data->'recent'))
       AND EXISTS(WITH incoming AS (
        SELECT x FROM jsonb_array_elements_text(data->'saved') x WHERE NOT (previous->'saved' ? x)
        UNION SELECT x FROM jsonb_array_elements_text(data->'recent') x WHERE NOT (previous->'recent' ? x))
        SELECT x FROM incoming EXCEPT SELECT item->>'key' FROM market_catalog()) THEN RETURN 404; END IF;
    DELETE FROM library_item WHERE user_id=uid AND NOT ((data->'saved') ? opportunity_key OR (data->'recent') ? opportunity_key);
    INSERT INTO library_item(user_id,opportunity_key,saved,last_seen)
        SELECT uid,coalesce(s.k,r.k),s.k IS NOT NULL,now()-r.pos*interval '1 microsecond'
        FROM jsonb_array_elements_text(data->'saved') s(k)
        FULL JOIN jsonb_array_elements_text(data->'recent') WITH ORDINALITY r(k,pos) ON r.k=s.k
        ON CONFLICT(user_id,opportunity_key) DO UPDATE SET saved=excluded.saved,
            last_seen=CASE WHEN previous->'recent'=data->'recent' THEN library_item.last_seen ELSE excluded.last_seen END,
            version=library_item.version+1
            WHERE library_item.saved<>excluded.saved OR (previous->'recent'<>data->'recent'
                AND library_item.last_seen IS DISTINCT FROM excluded.last_seen);
    UPDATE account SET library_view=data->>'view',library_version=library_version+1 WHERE id=uid RETURNING library_version INTO revision;
    PERFORM identity_event('marketplace.library.changed.v1',uid,revision,trace,5);
    RETURN 200;
END $$;

CREATE FUNCTION market_read(proof text,uid uuid,sid uuid,opts jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE cat text:=opts->>'category'; ordering text:=opts->>'sort'; size_n int:=(opts->>'limit')::int;
    page_n int:=(opts->>'page')::int; result jsonb;
BEGIN
    PERFORM identity_guard(proof);
    IF uid IS NOT NULL AND NOT market_member(proof,uid,sid) THEN RETURN NULL; END IF;
    IF opts ? 'key' THEN
        SELECT item INTO result FROM market_catalog(opts->>'key') WHERE item->>'key'=opts->>'key';
        RETURN result;
    END IF;
    WITH terms AS (SELECT DISTINCT lower(value) term FROM jsonb_array_elements_text(opts->'terms')),
    src AS (
        SELECT item x,item->>'kind' kind,item->>'key' k,l.saved,l.last_seen,
            (item#>>'{reward,minorUnits}')::bigint cents,(item->>'deadline')::timestamptz due,
            (item->>'activity')::timestamptz activity,
            (SELECT count(*) FROM terms WHERE strpos(lower(item->>'title'),term)>0) score
        FROM market_catalog() LEFT JOIN library_item l ON l.user_id=uid AND l.opportunity_key=item->>'key'
        WHERE listed AND NOT EXISTS(SELECT FROM terms WHERE strpos(lower(item->>'title'),term)=0
            AND strpos(lower(coalesce(item#>>'{repository,name}','')),term)=0
            AND NOT EXISTS(SELECT FROM jsonb_array_elements_text(item->'skills') skill WHERE strpos(lower(skill),term)>0))
    ), attrs AS (
        SELECT *,jsonb_strip_nulls(jsonb_build_object('tech',x->'skills','labels',x->'labels',
            'difficulty',x->'difficulty','mode',x->'mode','availability',x->'availability',
            'trust',x#>'{repository,verification}','language',x->'language','repo',x#>'{repository,name}',
            'reliability',x->'reliability','currency',x#>'{reward,currency}',
            'fresh',(SELECT jsonb_agg(d::text) FROM unnest(ARRAY[1,7,30]) d WHERE activity>=now()-d*interval '1 day'),
            'deadline',(SELECT jsonb_agg(d::text) FROM unnest(ARRAY[1,7,30]) d WHERE due BETWEEN now() AND now()+d*interval '1 day'))) fields
        FROM src WHERE (NOT opts ? 'min' OR cents>=(opts->>'min')::bigint)
            AND (NOT opts ? 'max' OR cents<=(opts->>'max')::bigint)
    ), matches AS MATERIALIZED (
        SELECT *,coalesce(kind=cat OR (cat='saved' AND saved) OR (cat='recent' AND last_seen IS NOT NULL),false) in_scope,
            ARRAY(SELECT f.key FROM jsonb_each(opts->'filters') f WHERE NOT EXISTS(
                SELECT FROM jsonb_array_elements_text(f.value) v WHERE fields->f.key ? v)) missed
        FROM attrs
    ), eligible AS (SELECT * FROM matches WHERE cardinality(missed)=0),
    ranked AS (
        SELECT x FROM eligible WHERE in_scope ORDER BY
            CASE WHEN ordering='relevance' THEN score END DESC,
            CASE WHEN ordering='high' THEN cents END DESC NULLS LAST,
            CASE WHEN ordering='low' THEN cents END NULLS LAST,
            CASE WHEN ordering='ending' THEN due END NULLS LAST,
            CASE WHEN ordering='difficulty' THEN array_position(ARRAY['Beginner','Intermediate','Advanced','Expert'],x->>'difficulty') END NULLS LAST,
            CASE WHEN ordering='recent' THEN last_seen END DESC NULLS LAST,
            CASE WHEN ordering IN ('newest','updated') THEN (x->>CASE WHEN ordering='newest' THEN 'created' ELSE 'updated' END)::timestamptz END DESC,
            k COLLATE "C" LIMIT size_n OFFSET (page_n-1)*size_n
    ), buckets AS (
        SELECT field,val,count(*) n,row_number() OVER(PARTITION BY field ORDER BY count(*) DESC,val COLLATE "C") rn
        FROM matches CROSS JOIN LATERAL jsonb_each(fields) f(field,vals)
        CROSS JOIN LATERAL (SELECT DISTINCT value val FROM jsonb_array_elements_text(
            CASE WHEN jsonb_typeof(vals)='array' THEN vals ELSE jsonb_build_array(vals) END)) v
        WHERE in_scope AND missed <@ ARRAY[field] GROUP BY field,val
    ), facets AS (SELECT field,jsonb_object_agg(val,n) entries FROM buckets WHERE rn<=100 GROUP BY field)
    SELECT jsonb_build_object('items',coalesce((SELECT jsonb_agg(x) FROM ranked),'[]'),
        'total',(SELECT count(*) FROM eligible WHERE in_scope),'page',page_n,'size',size_n,'asOf',statement_timestamp(),
        'counts',(SELECT jsonb_build_object('funded',count(*) FILTER(WHERE kind='funded'),
            'requested',count(*) FILTER(WHERE kind='requested'),'discover',count(*) FILTER(WHERE kind='discover'),
            'practice',count(*) FILTER(WHERE kind='practice'),'saved',count(*) FILTER(WHERE saved),
            'recent',count(last_seen)) FROM eligible),
        'facets',coalesce((SELECT jsonb_object_agg(field,entries) FROM facets),'{}')) INTO result;
    RETURN result;
END $$;

DO $$
DECLARE fn record;
BEGIN
    FOR fn IN SELECT oid::regprocedure signature,prosecdef FROM pg_proc
        WHERE pronamespace='mergebase'::regnamespace AND proname LIKE 'market\_%' LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn.signature);
        IF fn.prosecdef THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn.signature,current_database()||'_app');
        END IF;
    END LOOP;
END $$;
