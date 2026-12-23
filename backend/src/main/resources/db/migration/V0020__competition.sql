SET LOCAL lock_timeout='3s';

CREATE TABLE queue_entry (
    id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    bounty_id uuid NOT NULL REFERENCES bounty, hunter_id uuid NOT NULL REFERENCES account,
    ticket bigint GENERATED ALWAYS AS IDENTITY, state text NOT NULL CHECK(state IN ('waiting','offered','left','expired','accepted')),
    offered_at timestamptz, expires_at timestamptz, release_ref uuid UNIQUE,
    UNIQUE(bounty_id,ticket), UNIQUE(id,bounty_id,hunter_id),
    CHECK((offered_at IS NULL)=(expires_at IS NULL)),
    CHECK(state='left' OR (state='waiting')=(offered_at IS NULL)),
    CHECK(expires_at>offered_at AND expires_at<=offered_at+interval '24 hours')
);
CREATE TABLE claim (
    id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    bounty_id uuid NOT NULL REFERENCES bounty, hunter_id uuid NOT NULL REFERENCES account,
    spec_id uuid NOT NULL REFERENCES specification, state text NOT NULL CHECK(state IN ('active','expired','withdrawn','submitted')),
    last_activity timestamptz NOT NULL, offer_id uuid UNIQUE, release_ref uuid UNIQUE,
    FOREIGN KEY(bounty_id,spec_id) REFERENCES bounty(id,spec_id),
    FOREIGN KEY(offer_id,bounty_id,hunter_id) REFERENCES queue_entry(id,bounty_id,hunter_id), UNIQUE(id,bounty_id)
);
CREATE UNIQUE INDEX live_claim ON claim(bounty_id,hunter_id) WHERE state IN ('active','submitted');
CREATE UNIQUE INDEX live_ticket ON queue_entry(bounty_id,hunter_id) WHERE state IN ('waiting','offered');
CREATE INDEX competition_claims ON claim(hunter_id,created_at,id);
CREATE INDEX competition_offers ON queue_entry(hunter_id,expires_at) WHERE state='offered';
CREATE INDEX competition_due ON queue_entry(expires_at,id) WHERE state='offered';
CREATE INDEX competition_fifo ON queue_entry(bounty_id,ticket) WHERE state='waiting';
REVOKE ALL ON claim,queue_entry FROM PUBLIC;

ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('audit.recorded.v1','account.changed.v1','session.revoked.v1',
        'organization.changed.v1','membership.changed.v1','installation.changed.v1','repository.changed.v1','issue.synced.v1','learning.progress.v1',
        'proposal.changed.v1','maintainer_consent.changed.v1','funding.changed.v1','bounty.changed.v1',
        'marketplace.request.created.v1','marketplace.library.changed.v1','claim.changed.v1','queue_entry.changed.v1'));

CREATE OR REPLACE FUNCTION verify_audit_reference() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.event_type='audit.recorded.v1' THEN
        IF EXISTS (SELECT FROM mergebase.audit_event a
            WHERE a.id=NEW.aggregate_key::uuid AND a.version=NEW.aggregate_version
            AND a.correlation=(NEW.envelope->>'correlationId')::uuid AND a.created_at=NEW.created_at)
        THEN RETURN NEW; END IF;
    ELSIF current_user=current_database()||'_owner' THEN
        IF NEW.event_type='claim.changed.v1' AND EXISTS
            (SELECT FROM claim WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='queue_entry.changed.v1' AND EXISTS
            (SELECT FROM queue_entry WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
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



-- Effective counts never depend on the sweep interval. The issue lock serializes D8.
CREATE FUNCTION competition_busy(uid uuid,instant timestamptz) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT EXISTS(SELECT FROM claim c JOIN bounty b ON b.id=c.bounty_id WHERE c.hunter_id=uid
        AND (c.state='submitted' OR (c.state='active' AND b.deadline>instant)))
        OR EXISTS(SELECT FROM queue_entry WHERE hunter_id=uid AND state='offered' AND expires_at>instant)
$$;

CREATE FUNCTION competition_ready(bid uuid,instant timestamptz) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT EXISTS(
        SELECT FROM bounty b JOIN proposal p ON p.id=b.proposal_id
        JOIN issue i ON i.id=b.issue_id AND i.status='open'
        JOIN funding f ON f.id=b.funding_id AND f.state='confirmed' AND f.hold_reason IS NULL
        JOIN maintainer_consent mc ON mc.id=f.consent_id AND mc.spec_id=b.spec_id AND mc.decision='Granted'
        JOIN repository_grant g ON g.id=mc.grant_id AND g.authority_period=mc.authority_period
        JOIN repository r ON r.id=i.repo_id AND r.installation_id=mc.installation_id
        JOIN installation inst ON inst.id=r.installation_id AND inst.user_id=mc.reviewer_id
        JOIN github_public() pub ON pub.id=r.id
        JOIN account a ON a.id=p.sponsor_id AND a.status='active'
        JOIN user_role u ON u.user_id=a.id AND u.role_name='Funder' AND u.revoked_at IS NULL
        JOIN user_role v ON v.user_id=mc.reviewer_id AND v.role_name='Maintainer' AND v.revoked_at IS NULL
        WHERE b.id=bid AND b.status='active' AND p.status='approved'
            AND g.user_id=mc.reviewer_id AND g.repo_id=r.id AND g.capability='admin'
            AND g.revoked_at IS NULL AND NOT g.uncertain AND g.checked_at>instant-interval '15 minutes'
            AND NOT EXISTS(SELECT FROM webhook_receipt WHERE disputed_issue=i.id))
$$;

CREATE FUNCTION competition_seats(bid uuid,instant timestamptz)
RETURNS TABLE(participants int,reserved int,waiting boolean) LANGUAGE sql STABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT (SELECT count(*)::int FROM claim c JOIN bounty b ON b.id=c.bounty_id
            WHERE c.bounty_id=bid AND (c.state='submitted' OR (c.state='active' AND b.deadline>instant))),
        (SELECT count(*)::int FROM queue_entry WHERE bounty_id=bid AND state='offered' AND expires_at>instant),
        EXISTS(SELECT FROM queue_entry WHERE bounty_id=bid AND state='waiting')
$$;

CREATE OR REPLACE FUNCTION market_catalog(wanted text DEFAULT NULL) RETURNS TABLE(item jsonb,listed boolean)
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
        (NOT competition_ready(b.id,statement_timestamp()) OR b.status<>'active' OR i.status<>'open' OR f.hold_reason IS NOT NULL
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
    'participants',participants,'availability',CASE WHEN restricted THEN 'Restricted'
        WHEN deadline<=statement_timestamp() THEN 'Expired' WHEN mode='open' THEN 'Available'
        WHEN waiting OR reserved>0 OR participants>=capacity THEN 'Queue'
        WHEN mode='limited' AND capacity-participants=1 THEN 'Limited' ELSE 'Available' END),
    NOT restricted AND deadline>statement_timestamp() FROM paid
    CROSS JOIN LATERAL competition_seats(bid,statement_timestamp()) seats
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



CREATE FUNCTION competition_actor(proof text,uid uuid,sid uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(proof);
    PERFORM FROM account a JOIN browser_session s ON s.user_id=a.id JOIN user_role u ON u.user_id=a.id
        WHERE a.id=uid AND a.status='active' AND u.role_name='Hunter' AND u.revoked_at IS NULL
          AND s.id=sid AND s.active_role='Hunter' AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp()
          AND s.absolute_end>clock_timestamp() FOR SHARE;
    RETURN FOUND;
END $$;

CREATE FUNCTION competition_lock(uid uuid,bid uuid) RETURNS void LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    -- A dedicated transaction-scoped participant key avoids upgrading identity's shared locks.
    PERFORM pg_advisory_xact_lock(hashtextextended('competition:'||uid,0));
    PERFORM FROM issue WHERE id=(SELECT issue_id FROM bounty WHERE id=bid) FOR UPDATE;
    PERFORM FROM bounty WHERE id=bid FOR UPDATE;
    PERFORM FROM account a JOIN user_role u ON u.user_id=a.id WHERE a.id=uid AND u.role_name='Hunter' FOR SHARE;
    PERFORM FROM bounty b JOIN proposal p ON p.id=b.proposal_id JOIN funding f ON f.id=b.funding_id
        JOIN maintainer_consent mc ON mc.id=f.consent_id JOIN repository_grant g ON g.id=mc.grant_id
        JOIN repository r ON r.id=p.repo_id JOIN installation i ON i.id=r.installation_id
        JOIN organization o ON o.id=i.org_id JOIN membership m ON m.org_id=o.id AND m.user_id=i.user_id
        JOIN account a ON a.id=p.sponsor_id JOIN user_role u ON u.user_id=a.id AND u.role_name='Funder'
        JOIN account h ON h.id=mc.reviewer_id JOIN user_role v ON v.user_id=h.id AND v.role_name='Maintainer'
        JOIN user_role z ON z.user_id=h.id AND z.role_name='Company'
        WHERE b.id=bid FOR SHARE OF g,r,i,o,m,a,u,h,v,z;
END $$;

CREATE FUNCTION competition_snapshot(uid uuid,bid uuid,instant timestamptz) RETURNS jsonb
LANGUAGE sql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT jsonb_strip_nulls(jsonb_build_object('edition',s.edition,'deadline',b.deadline,
        'ready',competition_ready(bid,instant) AND b.deadline>instant
            AND uid NOT IN (p.sponsor_id,mc.reviewer_id)
            AND EXISTS(SELECT FROM account a JOIN user_role u ON u.user_id=a.id
                WHERE a.id=uid AND a.status='active' AND u.role_name='Hunter' AND u.revoked_at IS NULL),
        'busy',competition_busy(uid,instant),'capacity',p.capacity,'participants',seats.participants,
        'reserved',seats.reserved,'waiting',seats.waiting,'claim',c.id,'entry',q.id,
        'state',q.state,'expiresAt',q.expires_at,'revision',b.version,
        'head',(SELECT ticket FROM queue_entry WHERE bounty_id=bid AND state='waiting' ORDER BY ticket LIMIT 1)))
    FROM bounty b JOIN proposal p ON p.id=b.proposal_id JOIN specification s ON s.id=b.spec_id
        JOIN funding f ON f.id=b.funding_id JOIN maintainer_consent mc ON mc.id=f.consent_id
        CROSS JOIN competition_seats(bid,instant) seats
        LEFT JOIN claim c ON c.bounty_id=b.id AND c.hunter_id=uid AND c.state IN ('active','submitted') AND b.deadline>instant
        LEFT JOIN queue_entry q ON q.bounty_id=b.id AND q.hunter_id=uid AND b.deadline>instant
            AND (q.state='waiting' OR (q.state='offered' AND q.expires_at>instant))
    WHERE b.id=bid AND ((EXISTS(SELECT FROM github_public() r WHERE r.id=p.repo_id)
        AND NOT EXISTS(SELECT FROM repository_grant g WHERE g.repo_id=p.repo_id AND g.uncertain AND g.revoked_at IS NULL))
        OR c.id IS NOT NULL OR q.id IS NOT NULL)
$$;

CREATE FUNCTION competition_check(proof text,uid uuid,sid uuid,bid uuid,writing boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF writing THEN PERFORM identity_guard(proof); PERFORM competition_lock(uid,bid); END IF;
    IF NOT competition_actor(proof,uid,sid) THEN RETURN NULL; END IF;
    RETURN competition_snapshot(uid,bid,clock_timestamp());
END $$;

CREATE FUNCTION competition_transition(proof text,uid uuid,sid uuid,bid uuid,act text,
    ref uuid,trace uuid,expected jsonb) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE instant timestamptz; snap jsonb; b bounty; q queue_entry; c claim;
    room boolean; available boolean; event_id uuid; worker boolean:=sid IS NULL;
BEGIN
    PERFORM identity_guard(proof);
    PERFORM competition_lock(uid,bid);
    IF worker THEN
        IF act NOT IN ('promote','expire_claim','expire_offer') THEN RETURN 403; END IF;
    ELSIF NOT competition_actor(proof,uid,sid) OR act NOT IN ('accept','claim','leave','withdraw','join') THEN
        RETURN 403;
    END IF;
    SELECT * INTO STRICT b FROM bounty WHERE id=bid;
    instant:=clock_timestamp();
    snap:=competition_snapshot(uid,bid,instant);
    IF NOT worker AND (snap IS NULL OR snap IS DISTINCT FROM expected) THEN RETURN 412; END IF;
    room:=(snap->>'capacity')::int>(snap->>'participants')::int+(snap->>'reserved')::int;
    available:=(snap->>'capacity')::int=0 OR (room AND NOT (snap->>'waiting')::boolean AND (snap->>'reserved')::int=0);
    IF act IN ('promote','accept','claim','join') AND (snap->>'ready')::boolean IS NOT TRUE THEN RETURN 410; END IF;
    IF act IN ('promote','claim') AND (snap->>'busy')::boolean THEN RETURN 409; END IF;
    IF act IN ('claim','join') THEN
        IF snap ? 'entry' OR snap ? 'claim' THEN RETURN 409; END IF;
        IF (act='claim')<>available THEN RETURN 410; END IF;
        -- A due offer can still occupy the physical live-ticket index.
        SELECT * INTO q FROM queue_entry WHERE bounty_id=bid AND hunter_id=uid AND state='offered' AND expires_at<=instant;
        IF FOUND THEN
            PERFORM competition_transition(proof,uid,NULL,bid,'expire_offer',q.id,trace,NULL);
            q:=NULL;
        END IF;
    END IF;
    IF act='join' THEN
        INSERT INTO queue_entry(id,bounty_id,hunter_id,state) VALUES(ref,bid,uid,'waiting') RETURNING * INTO q;
    ELSIF act='promote' THEN
        IF NOT room OR snap->>'state' IS DISTINCT FROM 'waiting' OR snap->>'entry'<>ref::text THEN RETURN 410; END IF;
        UPDATE queue_entry SET state='offered',version=version+1,offered_at=instant,
            expires_at=least(instant+interval '24 hours',b.deadline)
            WHERE id=ref AND hunter_id=uid AND bounty_id=bid AND state='waiting' AND ticket=(snap->>'head')::bigint
            RETURNING * INTO q;
        IF NOT FOUND THEN RETURN 410; END IF;
    ELSIF act IN ('leave','accept') THEN
        IF act='accept' AND snap->>'state' IS DISTINCT FROM 'offered' THEN RETURN 410; END IF;
        UPDATE queue_entry SET state=CASE WHEN act='accept' THEN 'accepted' ELSE 'left' END,
            version=version+1,release_ref=CASE WHEN act='leave' THEN ref END
            WHERE id=(snap->>'entry')::uuid AND hunter_id=uid AND bounty_id=bid
            AND (state='waiting' OR (state='offered' AND expires_at>instant)) RETURNING * INTO q;
        IF NOT FOUND THEN RETURN 410; END IF;
    ELSIF act='expire_offer' THEN
        UPDATE queue_entry SET state='expired',version=version+1
            WHERE id=ref AND hunter_id=uid AND bounty_id=bid AND state='offered' AND expires_at<=instant RETURNING * INTO q;
        IF NOT FOUND THEN RETURN 410; END IF;
    ELSIF act IN ('withdraw','expire_claim') THEN
        UPDATE claim SET state=CASE WHEN worker THEN 'expired' ELSE 'withdrawn' END,version=version+1,
            release_ref=CASE WHEN NOT worker THEN ref END
            WHERE bounty_id=bid AND hunter_id=uid AND state='active' AND
            ((worker AND id=ref AND b.deadline<=instant) OR (NOT worker AND id=(snap->>'claim')::uuid AND b.deadline>instant))
            RETURNING * INTO c;
        IF NOT FOUND THEN RETURN 410; END IF;
    ELSE
        IF act<>'claim' OR act IS NULL THEN RETURN 410; END IF;
    END IF;
    IF act IN ('claim','accept') THEN
        IF competition_busy(uid,instant) THEN RAISE EXCEPTION 'Concurrent commitment'; END IF;
        INSERT INTO claim(id,bounty_id,hunter_id,spec_id,state,last_activity,offer_id)
            VALUES(ref,bid,uid,b.spec_id,'active',instant,q.id) RETURNING * INTO c;
    END IF;
    IF q.id IS NOT NULL THEN PERFORM identity_event('queue_entry.changed.v1',q.id,q.version,trace,5); END IF;
    IF c.id IS NOT NULL THEN PERFORM identity_event('claim.changed.v1',c.id,c.version,trace,5); END IF;
    IF worker THEN
        event_id:=gen_random_uuid();
        INSERT INTO audit_event(id,actor_kind,action,resource_key,correlation,outcome,metadata)
            VALUES(event_id,'WORKER','competition.'||act,'bounty:'||bid,trace,'SUCCESS','{"source":"SCHEDULED"}');
        PERFORM identity_event('audit.recorded.v1',event_id,1,trace,5);
    END IF;
    RETURN 200;
END $$;

CREATE FUNCTION competition_jobs(proof text) RETURNS TABLE(uid uuid,bid uuid,act text,ref uuid)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(proof);
    RETURN QUERY WITH due AS (
        SELECT c.hunter_id,c.bounty_id,'expire_claim' task,c.id,b.deadline stamp
            FROM claim c JOIN bounty b ON b.id=c.bounty_id WHERE c.state='active' AND b.deadline<=now()
        UNION ALL SELECT q.hunter_id,q.bounty_id,'expire_offer',q.id,q.expires_at FROM queue_entry q
            WHERE q.state='offered' AND q.expires_at<=now()
        UNION ALL SELECT h.hunter_id,h.bounty_id,'promote',h.id,h.created_at
            FROM (SELECT DISTINCT ON (bounty_id) * FROM queue_entry WHERE state='waiting' ORDER BY bounty_id,ticket) h
            JOIN bounty b ON b.id=h.bounty_id JOIN proposal p ON p.id=b.proposal_id
            CROSS JOIN LATERAL competition_seats(b.id,now()) s
            WHERE p.capacity>s.participants+s.reserved AND NOT competition_busy(h.hunter_id,now())
                AND (competition_snapshot(h.hunter_id,b.id,now())->>'ready')::boolean
    ) SELECT hunter_id,bounty_id,task,id FROM due ORDER BY stamp,id LIMIT 32;
END $$;

CREATE FUNCTION competition_page(proof text,uid uuid,sid uuid,bid uuid,ref uuid,opts jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE result jsonb;
BEGIN
    IF NOT competition_actor(proof,uid,sid) THEN RETURN NULL; END IF;
    IF bid IS NOT NULL AND ref IS NULL AND NOT EXISTS(
        SELECT FROM bounty b JOIN proposal p ON p.id=b.proposal_id JOIN github_public() r ON r.id=p.repo_id
        WHERE b.id=bid AND NOT EXISTS(SELECT FROM repository_grant g WHERE g.repo_id=r.id AND g.uncertain AND g.revoked_at IS NULL))
        THEN RETURN NULL; END IF;
    WITH owned AS (
        SELECT c.id,c.bounty_id,c.created_at,c.version,
            CASE WHEN c.state='active' AND cb.deadline<=now() THEN 'expired' ELSE c.state END state,c.release_ref,NULL::timestamptz expires,NULL::bigint ticket
        FROM claim c JOIN bounty cb ON cb.id=c.bounty_id WHERE c.hunter_id=uid AND (bid IS NULL OR ref IS NOT NULL)
        UNION ALL
        SELECT q.id,q.bounty_id,q.created_at,q.version,
            CASE WHEN q.state='offered' AND q.expires_at<=now() THEN 'expired' ELSE q.state END,q.release_ref,q.expires_at,q.ticket
        FROM queue_entry q WHERE q.hunter_id=uid AND (bid IS NULL OR bid=q.bounty_id)
    ), rows AS (
        SELECT o.*,s.edition,b.deadline,
            CASE WHEN o.ticket IS NOT NULL AND o.state IN ('waiting','offered') AND b.deadline>now()
                AND (o.expires IS NULL OR o.expires>now()) THEN
                (SELECT count(*) FROM queue_entry z WHERE z.bounty_id=b.id AND z.ticket<=o.ticket
                    AND (z.state='waiting' OR (z.state='offered' AND z.expires_at>now()))) END rank_n
        FROM owned o JOIN bounty b ON b.id=o.bounty_id JOIN specification s ON s.id=b.spec_id
        WHERE (bid IS NULL OR b.id=bid) AND (ref IS NULL OR ref IN (o.id,o.release_ref))
            AND (opts->>'filter' IS NULL OR opts->>'filter'=o.state)
            AND strpos(b.id::text,coalesce(opts->>'q',''))>0
    ), page AS (
        SELECT * FROM rows WHERE bid IS NULL OR ref IS NOT NULL OR rank_n IS NOT NULL
        ORDER BY CASE WHEN opts->>'sort'='newest' THEN created_at END DESC,created_at,id
        LIMIT (opts->>'limit')::int+1 OFFSET (opts->>'offset')::int
    )
    SELECT coalesce(jsonb_agg(CASE WHEN bid IS NOT NULL AND ref IS NULL THEN
            jsonb_build_object('rank',rank_n,'state',state,'own',true)
        ELSE jsonb_strip_nulls(jsonb_build_object('id',id,'bountyId',bounty_id,'edition',edition,
            'state',state,'version',version,'position',rank_n,'expiresAt',coalesce(expires,deadline)))
        END),'[]') INTO result FROM page;
    RETURN result;
END $$;

DO $$
DECLARE fn record;
BEGIN
    FOR fn IN SELECT oid::regprocedure signature,prosecdef FROM pg_proc
        WHERE pronamespace='mergebase'::regnamespace AND proname LIKE 'competition\_%' LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn.signature);
        IF fn.prosecdef THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn.signature,current_database()||'_app');
        END IF;
    END LOOP;
END $$;
