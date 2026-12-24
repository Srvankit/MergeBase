SET LOCAL lock_timeout='3s';

-- The owner provisions pseudonyms from verified gateway enrollment only.
ALTER TABLE operator ADD COLUMN person_ref uuid, ADD COLUMN enrolled_person uuid,
    ADD CHECK(person_ref IS NULL OR person_ref IS NOT DISTINCT FROM enrolled_person),
    ADD COLUMN adjudicate boolean NOT NULL DEFAULT false,
    ADD COLUMN recover_commitment boolean NOT NULL DEFAULT false;
ALTER TABLE account ADD COLUMN person_ref uuid, ADD COLUMN enrolled_person uuid,
    ADD CHECK(person_ref IS NULL OR person_ref IS NOT DISTINCT FROM enrolled_person);
ALTER TABLE claim ADD COLUMN released_at timestamptz, ADD COLUMN release_evidence jsonb,
    ADD CHECK ((released_at IS NULL)=(release_evidence IS NULL)),
    ADD CHECK (released_at IS NULL OR (state='submitted' AND release_ref IS NOT NULL));

CREATE TABLE winner_decision (
    id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version=1),
    bounty_id uuid NOT NULL UNIQUE REFERENCES bounty,
    claim_id uuid NOT NULL UNIQUE REFERENCES claim, review_id uuid NOT NULL UNIQUE REFERENCES technical_review,
    authority uuid NOT NULL REFERENCES operator, person_ref uuid NOT NULL,
    funding_id uuid NOT NULL UNIQUE REFERENCES funding, beneficiary uuid NOT NULL REFERENCES account,
    candidates jsonb NOT NULL, findings jsonb NOT NULL, assurance jsonb NOT NULL,
    FOREIGN KEY(claim_id,bounty_id) REFERENCES claim(id,bounty_id)
);
CREATE TABLE settlement (
    id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    winner_id uuid NOT NULL UNIQUE REFERENCES winner_decision, approver_id uuid NOT NULL REFERENCES operator,
    person_ref uuid NOT NULL, assurance jsonb NOT NULL, authorized_minor bigint NOT NULL CHECK(authorized_minor>0),
    state text NOT NULL CHECK(state IN ('authorized','processing','held','completed')),
    CHECK (id=winner_id)
);
CREATE TABLE payout (
    id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0), settlement_id uuid NOT NULL UNIQUE REFERENCES settlement,
    execution_key uuid NOT NULL UNIQUE, provider_ref text UNIQUE NOT NULL,
    state text NOT NULL CHECK(state IN ('pending','unknown','failed','completed')),
    movement uuid UNIQUE, CHECK((state='completed')=(movement IS NOT NULL))
);
CREATE TABLE refund (
    id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0), funding_id uuid NOT NULL REFERENCES funding,
    amount_minor bigint NOT NULL CHECK(amount_minor>0), provider_ref text UNIQUE,
    state text NOT NULL CHECK(state IN ('requested','approved','denied','processing','unknown','failed','completed'))
);
CREATE TABLE dispute (
    id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0), funding_id uuid NOT NULL REFERENCES funding,
    opened_by uuid NOT NULL REFERENCES account, reason text NOT NULL CHECK(btrim(reason)<>''),
    state text NOT NULL, evidence jsonb NOT NULL, acknowledgment jsonb
);
REVOKE ALL ON winner_decision,settlement,payout,refund,dispute FROM PUBLIC;
CREATE TRIGGER immutable_winner BEFORE UPDATE OR DELETE ON winner_decision
    FOR EACH ROW EXECUTE FUNCTION contribution_immutable();
CREATE TRIGGER deferred_refund BEFORE INSERT OR UPDATE OR DELETE ON refund
    FOR EACH ROW EXECUTE FUNCTION contribution_immutable();

-- Preserve the B08 binding for funding discrepancies. A payout conflict
-- instead references its immutable execution, whose winner fixes the issue.
ALTER TABLE webhook_receipt DROP CONSTRAINT discrepancy_binding,
    ADD COLUMN payout_id uuid REFERENCES payout, ADD COLUMN observation jsonb,
    ADD CONSTRAINT discrepancy_binding CHECK (
    (payout_id IS NULL AND observation IS NULL AND
        ((disputed_funding IS NULL AND disputed_issue IS NULL AND provider<>'payment-sim-dispute')
        OR (disputed_funding IS NOT NULL AND disputed_issue IS NOT NULL AND provider='payment-sim-dispute'
          AND conflict AND event_name IS NOT DISTINCT FROM 'confirmed' AND status='dead')))
    OR (payout_id IS NOT NULL AND observation IS NOT NULL AND disputed_funding IS NULL
        AND provider IN ('payout-sim','payout-observation') AND conflict=(disputed_issue IS NOT NULL)
        AND status=CASE WHEN conflict THEN 'dead' ELSE 'done' END));
CREATE INDEX payout_evidence ON webhook_receipt(payout_id) WHERE payout_id IS NOT NULL;
CREATE TRIGGER immutable_payout_receipt BEFORE UPDATE OR DELETE ON webhook_receipt
    FOR EACH ROW WHEN (OLD.payout_id IS NOT NULL) EXECUTE FUNCTION contribution_immutable();

CREATE OR REPLACE FUNCTION preserve_discrepancy() RETURNS trigger LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF TG_OP='INSERT' THEN
        IF NEW.payout_id IS NOT NULL AND EXISTS(SELECT FROM payout po
            JOIN winner_decision w ON w.id=po.settlement_id JOIN bounty b ON b.id=w.bounty_id
            WHERE po.id=NEW.payout_id AND b.issue_id=NEW.disputed_issue) THEN RETURN NEW; END IF;
        IF EXISTS(SELECT FROM funding f JOIN specification s ON s.id=f.spec_id
                  JOIN proposal p ON p.id=s.proposal_id
                  WHERE f.id=NEW.disputed_funding AND f.state='failed' AND p.issue_id=NEW.disputed_issue)
            THEN RETURN NEW; END IF;
    END IF;
    RAISE EXCEPTION 'Invalid discrepancy mutation' USING ERRCODE='23514';
END $$;



-- D17. B10 participation counts still include the historical submitted
-- participant. Only the personal allowance and effective seats are time scoped.
CREATE OR REPLACE FUNCTION competition_busy(uid uuid,instant timestamptz) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT EXISTS(SELECT FROM claim c JOIN bounty b ON b.id=c.bounty_id WHERE c.hunter_id=uid
        AND ((c.state='submitted' AND c.released_at IS NULL) OR (c.state='active' AND b.deadline>instant)))
        OR EXISTS(SELECT FROM queue_entry WHERE hunter_id=uid AND state='offered' AND expires_at>instant)
$$;


CREATE FUNCTION resolution_occupancy(bid uuid,instant timestamptz) RETURNS int
LANGUAGE sql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT CASE WHEN p.capacity=0 OR b.deadline<=instant THEN 0 ELSE seats.participants+seats.reserved END
    FROM bounty b JOIN proposal p ON p.id=b.proposal_id CROSS JOIN competition_seats(b.id,instant) seats WHERE b.id=bid
$$;
CREATE FUNCTION resolution_release_guard() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
    IF OLD.released_at IS NOT NULL THEN RAISE EXCEPTION 'Permanent commitment release'; END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER preserve_release BEFORE UPDATE OR DELETE ON claim
    FOR EACH ROW EXECUTE FUNCTION resolution_release_guard();

DO $$
DECLARE rule name;
BEGIN
    SELECT conname INTO STRICT rule FROM pg_constraint WHERE conrelid='queue_entry'::regclass
        AND contype='c' AND pg_get_constraintdef(oid) LIKE '%waiting%offered_at%';
    EXECUTE format('ALTER TABLE queue_entry DROP CONSTRAINT %I',rule);
END $$;
ALTER TABLE queue_entry ADD CHECK(state IN ('left','expired') OR (state='waiting')=(offered_at IS NULL));
CREATE OR REPLACE FUNCTION competition_transition(proof text,uid uuid,sid uuid,bid uuid,act text,
    ref uuid,trace uuid,expected jsonb) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE instant timestamptz; snap jsonb; b bounty; q queue_entry; c claim;
    room boolean; available boolean; event_id uuid; worker boolean:=sid IS NULL;
BEGIN
    PERFORM identity_guard(proof);
    PERFORM competition_lock(uid,bid);
    IF worker THEN
        IF act NOT IN ('promote','expire_wait','expire_claim','expire_offer') THEN RETURN 403; END IF;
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
    ELSIF act='expire_wait' THEN
        UPDATE queue_entry SET state='expired',version=version+1
            WHERE id=ref AND hunter_id=uid AND bounty_id=bid AND state='waiting' AND b.deadline<=instant RETURNING * INTO q;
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


CREATE OR REPLACE FUNCTION competition_jobs(proof text) RETURNS TABLE(uid uuid,bid uuid,act text,ref uuid)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(proof);
    RETURN QUERY WITH due AS (
        SELECT c.hunter_id,c.bounty_id,'expire_claim' task,c.id,b.deadline stamp
            FROM claim c JOIN bounty b ON b.id=c.bounty_id WHERE c.state='active' AND b.deadline<=now()
        UNION ALL SELECT q.hunter_id,q.bounty_id,'expire_offer',q.id,q.expires_at FROM queue_entry q
            WHERE q.state='offered' AND q.expires_at<=now()
        UNION ALL SELECT q.hunter_id,q.bounty_id,'expire_wait',q.id,b.deadline
            FROM queue_entry q JOIN bounty b ON b.id=q.bounty_id WHERE q.state='waiting' AND b.deadline<=now()
        UNION ALL SELECT h.hunter_id,h.bounty_id,'promote',h.id,h.created_at
            FROM (SELECT DISTINCT ON (bounty_id) * FROM queue_entry WHERE state='waiting' ORDER BY bounty_id,ticket) h
            JOIN bounty b ON b.id=h.bounty_id JOIN proposal p ON p.id=b.proposal_id
            WHERE b.deadline>now() AND p.capacity>resolution_occupancy(b.id,now()) AND NOT competition_busy(h.hunter_id,now())
                AND (competition_snapshot(h.hunter_id,b.id,now())->>'ready')::boolean
    ) SELECT hunter_id,bounty_id,task,id FROM due ORDER BY stamp,id LIMIT 32;
END $$;


CREATE OR REPLACE FUNCTION competition_page(proof text,uid uuid,sid uuid,bid uuid,ref uuid,opts jsonb) RETURNS jsonb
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
            CASE WHEN q.state='waiting' AND EXISTS(SELECT FROM bounty cb WHERE cb.id=q.bounty_id AND cb.deadline<=now()) THEN 'expired'
                WHEN q.state='offered' AND q.expires_at<=now() THEN 'expired' ELSE q.state END,q.release_ref,q.expires_at,q.ticket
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
            'state',state,'version',version,
            'releasedAt',(SELECT released_at FROM claim WHERE claim.id=page.id),
            'personalCommitment',CASE WHEN state='submitted' THEN EXISTS(SELECT FROM claim WHERE claim.id=page.id AND released_at IS NULL)
                ELSE state IN ('active','offered') END,
            'reservedSeat',state IN ('active','submitted','offered') AND deadline>now()
                AND EXISTS(SELECT FROM bounty b JOIN proposal p ON p.id=b.proposal_id WHERE b.id=page.bounty_id AND p.capacity>0),
            'capacityExpired',deadline<=now(),
            'technicalReview',CASE WHEN state='submitted' THEN 'requires_revalidation' ELSE 'inapplicable' END,
            'winnerEligibility',CASE WHEN EXISTS(SELECT FROM winner_decision w WHERE w.claim_id=page.id) THEN 'selected'
                WHEN state='submitted' AND NOT EXISTS(SELECT FROM winner_decision w WHERE w.bounty_id=page.bounty_id)
                    THEN 'requires_revalidation' ELSE 'inapplicable' END,
            'winner',EXISTS(SELECT FROM winner_decision w WHERE w.claim_id=page.id),
            'financialHold',EXISTS(SELECT FROM bounty b JOIN webhook_receipt r ON r.disputed_issue=b.issue_id WHERE b.id=page.bounty_id),
            'position',rank_n,'expiresAt',coalesce(expires,deadline)))
        END),'[]') INTO result FROM page;
    RETURN result;
END $$;


ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('audit.recorded.v1','account.changed.v1','session.revoked.v1',
        'organization.changed.v1','membership.changed.v1','installation.changed.v1','repository.changed.v1','issue.synced.v1','learning.progress.v1',
        'proposal.changed.v1','maintainer_consent.changed.v1','funding.changed.v1','bounty.changed.v1',
        'marketplace.request.created.v1','marketplace.library.changed.v1','claim.changed.v1','queue_entry.changed.v1',
        'submission.changed.v1','attempt.created.v1','technical_review.changed.v1',
        'winner_decision.changed.v1','settlement.changed.v1','payout.changed.v1','refund.changed.v1','journal.posted.v1'));

CREATE OR REPLACE FUNCTION verify_audit_reference() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.event_type='audit.recorded.v1' THEN
        IF EXISTS (SELECT FROM mergebase.audit_event a
            WHERE a.id=NEW.aggregate_key::uuid AND a.version=NEW.aggregate_version
            AND a.correlation=(NEW.envelope->>'correlationId')::uuid AND a.created_at=NEW.created_at)
        THEN RETURN NEW; END IF;
    ELSIF current_user=current_database()||'_owner' THEN
        IF NEW.event_type='winner_decision.changed.v1' AND EXISTS
            (SELECT FROM winner_decision WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='settlement.changed.v1' AND EXISTS
            (SELECT FROM settlement WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='payout.changed.v1' AND EXISTS
            (SELECT FROM payout WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='refund.changed.v1' AND EXISTS
            (SELECT FROM refund WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='journal.posted.v1' AND EXISTS
            (SELECT FROM journal WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='submission.changed.v1' AND EXISTS
            (SELECT FROM submission WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='attempt.created.v1' AND EXISTS
            (SELECT FROM attempt WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='technical_review.changed.v1' AND EXISTS
            (SELECT FROM technical_review WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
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


INSERT INTO ledger_account(code) VALUES ('payable');
CREATE OR REPLACE FUNCTION finance_balance() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE f funding; kind text; amount bigint; debit text; credit text;
BEGIN
    SELECT * INTO STRICT f FROM funding WHERE provider_ref=NEW.reconciliation_ref AND state='confirmed';
    kind:=split_part(NEW.operation_key,':',1);
    IF NEW.operation_key<>kind||':'||f.id OR kind NOT IN ('gross','fee','reward','reserve','payout') THEN RAISE EXCEPTION 'Unknown journal'; END IF;
    IF kind IN ('reserve','payout') THEN
        IF NOT EXISTS(SELECT FROM winner_decision w JOIN settlement s ON s.id=w.id
            LEFT JOIN payout po ON po.settlement_id=s.id
            WHERE w.funding_id=f.id AND s.authorized_minor=f.reward_minor
            AND (kind='reserve' OR po.state='completed' AND s.state='completed'))
            THEN RAISE EXCEPTION 'No corresponding entitlement'; END IF;
        amount:=f.reward_minor;
        debit:=CASE kind WHEN 'reserve' THEN 'obligation' ELSE 'payable' END;
        credit:=CASE kind WHEN 'reserve' THEN 'payable' ELSE 'clearing' END;
    ELSIF kind='gross' THEN
        amount:=f.reward_minor+f.fee_minor; debit:='clearing'; credit:='unallocated';
    ELSE
        PERFORM FROM bounty WHERE funding_id=f.id;
        IF NOT FOUND THEN RAISE EXCEPTION 'Missing activation'; END IF;
        debit:='unallocated';
        IF kind='fee' THEN amount:=f.fee_minor; credit:='deferred_fee';
        ELSE amount:=f.reward_minor; credit:='obligation'; END IF;
    END IF;
    IF (SELECT count(*) FROM posting p JOIN ledger_account a ON a.id=p.ledger_id
        WHERE p.journal_id=NEW.id AND a.currency=NEW.currency
        AND ((line_no=1 AND code=debit AND signed_minor=amount)
          OR (line_no=2 AND code=credit AND signed_minor=-amount)))<>2 THEN
        RAISE EXCEPTION 'Invalid journal' USING ERRCODE='23514';
    END IF;
    RETURN NULL;
END $$;


CREATE OR REPLACE FUNCTION finance_complete() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE fid uuid; f funding; allocated boolean;
BEGIN
    IF TG_TABLE_NAME='bounty' THEN fid:=NEW.funding_id; ELSE fid:=NEW.id; END IF;
    SELECT * INTO STRICT f FROM funding WHERE id=fid;
    allocated:=EXISTS(SELECT FROM bounty WHERE funding_id=fid);
    IF (allocated AND f.state<>'confirmed') OR (f.state='confirmed' AND
        ((NOT allocated AND f.hold_reason IS NULL)
         OR (SELECT count(*) FROM journal WHERE reconciliation_ref=f.provider_ref AND split_part(operation_key,':',1) IN ('gross','fee','reward'))<>CASE WHEN allocated THEN 3 ELSE 1 END))
        THEN RAISE EXCEPTION 'Incomplete simulation accounting' USING ERRCODE='23514'; END IF;
    RETURN NULL;
END $$;


CREATE FUNCTION resolution_post(f funding,kind text,trace uuid) RETURNS void
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF kind='reserve' THEN PERFORM finance_post(f,kind,f.reward_minor,'obligation','payable');
    ELSIF kind='payout' THEN PERFORM finance_post(f,kind,f.reward_minor,'payable','clearing');
    ELSE RAISE EXCEPTION 'Unsupported movement'; END IF;
    PERFORM identity_event('journal.posted.v1',id,version,trace,5) FROM journal WHERE operation_key=kind||':'||f.id;
END $$;

CREATE FUNCTION resolution_audit(action_name text,resource text,trace uuid) RETURNS void
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE eid uuid:=gen_random_uuid();
BEGIN
    INSERT INTO audit_event(id,actor_kind,action,resource_key,correlation,outcome,metadata)
        VALUES(eid,'SYSTEM',action_name,resource,trace,'SUCCESS','{"source":"INTERNAL"}');
    PERFORM identity_event('audit.recorded.v1',eid,1,trace,5);
END $$;

-- Owner-only assurance provisioning. Account and operator roles never inherit
-- these capabilities. Every change rotates the affected authority version.
CREATE FUNCTION resolution_provision(staff boolean,target uuid,person uuid,judge boolean,recover boolean,
    expected bigint,trace uuid) RETURNS void LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF current_user<>current_database()||'_owner' OR (person IS NULL AND (judge OR recover))
        OR (NOT staff AND (judge OR recover)) THEN RAISE EXCEPTION 'Owner assurance required'; END IF;
    IF staff THEN
        UPDATE operator SET enrolled_person=coalesce(enrolled_person,person),person_ref=person,adjudicate=judge,recover_commitment=recover
            WHERE id=target AND version=expected AND (enrolled_person IS NULL OR person IS NULL OR enrolled_person=person);
    ELSE
        UPDATE account SET enrolled_person=coalesce(enrolled_person,person),person_ref=person,version=version+1
            WHERE id=target AND version=expected AND (enrolled_person IS NULL OR person IS NULL OR enrolled_person=person);
    END IF;
    IF NOT FOUND THEN RAISE EXCEPTION 'Stale authority'; END IF;
    PERFORM resolution_audit(CASE WHEN person IS NULL THEN 'assurance.revoke' ELSE 'assurance.provision' END,
        CASE WHEN staff THEN 'operator:' ELSE 'account:' END||target,trace);
END $$;

CREATE FUNCTION resolution_transition() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF TG_OP='UPDATE' AND NEW.version=OLD.version+1 THEN
        IF TG_TABLE_NAME='dispute' THEN
            IF OLD.acknowledgment IS NULL AND NEW.acknowledgment IS NOT NULL AND
               to_jsonb(NEW)-'acknowledgment'-'version'=to_jsonb(OLD)-'acknowledgment'-'version' THEN RETURN NEW; END IF;
        ELSIF TG_TABLE_NAME='settlement' THEN
            IF to_jsonb(NEW)-'state'-'version'=to_jsonb(OLD)-'state'-'version'
               AND ((OLD.state IN ('authorized','held') AND NEW.state='processing')
                OR (OLD.state='processing' AND NEW.state IN ('held','completed'))) THEN RETURN NEW; END IF;
        ELSIF TG_TABLE_NAME='payout' THEN
            IF to_jsonb(NEW)-'state'-'version'-'movement'=to_jsonb(OLD)-'state'-'version'-'movement'
                AND ((OLD.state='pending' AND NEW.state='unknown')
                 OR (OLD.state IN ('pending','unknown') AND NEW.state IN ('failed','completed'))
                 OR (OLD.state='failed' AND NEW.state='completed' AND EXISTS(
                    SELECT FROM webhook_receipt r WHERE r.payout_id=OLD.id AND r.provider='payout-observation'
                    AND r.observation->>'movement'=NEW.movement::text AND r.event_name='completed')
                    AND EXISTS(SELECT FROM webhook_receipt r WHERE r.payout_id=OLD.id AND r.conflict
                        AND r.event_name='completed' AND r.observation->>'movement'=NEW.movement::text))) THEN RETURN NEW; END IF;
        END IF;
    END IF;
    RAISE EXCEPTION 'Invalid financial transition' USING ERRCODE='23514';
END $$;
CREATE TRIGGER settlement_edges BEFORE UPDATE OR DELETE ON settlement FOR EACH ROW EXECUTE FUNCTION resolution_transition();
CREATE TRIGGER payout_edges BEFORE UPDATE OR DELETE ON payout FOR EACH ROW EXECUTE FUNCTION resolution_transition();
CREATE TRIGGER dispute_ack BEFORE UPDATE OR DELETE ON dispute FOR EACH ROW EXECUTE FUNCTION resolution_transition();

-- All participant keys precede the B08 issue fence. Reject a changed
-- membership set instead of acquiring another key in reverse order.
CREATE FUNCTION resolution_balanced() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE wid uuid:=CASE WHEN TG_TABLE_NAME='payout' THEN (to_jsonb(NEW)->>'settlement_id')::uuid ELSE NEW.id END;
BEGIN
    IF NOT EXISTS(SELECT FROM settlement s JOIN winner_decision w ON w.id=s.id JOIN funding f ON f.id=w.funding_id
        LEFT JOIN payout po ON po.settlement_id=s.id WHERE s.id=wid AND s.authorized_minor=f.reward_minor
        AND s.person_ref<>w.person_ref AND (s.state='authorized')=(po.id IS NULL)
        AND (s.state='completed')=coalesce(po.state='completed',false)
        AND EXISTS(SELECT FROM journal WHERE operation_key='reserve:'||f.id)
        AND (s.state='completed')=EXISTS(SELECT FROM journal WHERE operation_key='payout:'||f.id))
        THEN RAISE EXCEPTION 'Incomplete settlement' USING ERRCODE='23514'; END IF;
    RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER settlement_balanced AFTER INSERT OR UPDATE ON settlement
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION resolution_balanced();
CREATE CONSTRAINT TRIGGER payout_balanced AFTER INSERT OR UPDATE ON payout
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION resolution_balanced();

CREATE FUNCTION resolution_lock(bid uuid) RETURNS void LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE actors uuid[]; uid uuid;
BEGIN
    SELECT ARRAY(SELECT DISTINCT hunter_id FROM claim WHERE bounty_id=bid AND state='submitted' ORDER BY hunter_id) INTO actors;
    FOREACH uid IN ARRAY actors LOOP
        PERFORM pg_advisory_xact_lock(hashtextextended('competition:'||uid,0));
    END LOOP;
    PERFORM FROM issue WHERE id=(SELECT issue_id FROM bounty WHERE id=bid) FOR UPDATE;
    PERFORM FROM bounty WHERE id=bid FOR UPDATE;
    IF NOT FOUND OR EXISTS(SELECT FROM claim WHERE bounty_id=bid AND state='submitted' AND NOT hunter_id=ANY(actors))
        THEN RAISE EXCEPTION 'Changed participants' USING ERRCODE='40001'; END IF;
    FOREACH uid IN ARRAY actors LOOP PERFORM competition_lock(uid,bid); END LOOP;
    PERFORM FROM claim WHERE bounty_id=bid FOR UPDATE;
    PERFORM FROM funding WHERE id=(SELECT funding_id FROM bounty WHERE id=bid) FOR UPDATE;
END $$;

-- Latest review only. Never drop a candidate because an identity, grant or
-- other mutable proof went missing.
CREATE FUNCTION resolution_candidates(bid uuid) RETURNS jsonb LANGUAGE sql STABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT coalesce(jsonb_agg(jsonb_build_object(
        'claim',c.id,'claimVersion',c.version,'hunter',c.hunter_id,'submission',s.id,'attempt',a.id,'spec',c.spec_id,
        'edition',sp.edition,'review',t.id,'reviewer',t.reviewer_id,'decision',t.decision,
        'at',t.created_at,'submitted',a.submitted_at,'head',a.head_sha,'pr',s.pr_id,'number',s.pr_number,
        'base',a.evidence->>'baseRef','mergedAt',t.evidence->>'mergedAt','mergeSha',t.evidence->>'mergeSha',
        'subject',e.subject,'repo',r.github_id,'issue',i.github_id,'issueNumber',i.issue_no,
        'hunterEpoch',hunter.version,'reviewerEpoch',reviewer.version,'issueState',i.status,'name',r.full_name,'installation',inst.github_id,
        'eligible',coalesce(t.decision='accepted' AND t.compliant AND t.evidence->>'checks'='passed'
            AND a.spec_id=b.spec_id AND a.submitted_at<b.deadline AND (t.evidence->>'mergedAt')::timestamptz<b.deadline
            AND e.subject=t.evidence->>'author' AND a.head_sha=t.evidence->>'head'
            AND hunter.status='active' AND reviewer.status='active'
            AND EXISTS(SELECT FROM user_role WHERE user_id=hunter.id AND role_name='Hunter' AND revoked_at IS NULL)
            AND EXISTS(SELECT FROM user_role WHERE user_id=reviewer.id AND role_name='Maintainer' AND revoked_at IS NULL)
            AND contribution_reviewer(t.reviewer_id,r.id),false))
        ORDER BY c.id),'[]')
    FROM claim c JOIN bounty b ON b.id=c.bounty_id JOIN specification sp ON sp.id=c.spec_id
    JOIN issue i ON i.id=b.issue_id JOIN repository r ON r.id=i.repo_id JOIN installation inst ON inst.id=r.installation_id
    JOIN account hunter ON hunter.id=c.hunter_id LEFT JOIN external_identity e ON e.user_id=hunter.id AND e.provider='github'
    LEFT JOIN submission s ON s.claim_id=c.id AND s.repo_id=r.id
    LEFT JOIN LATERAL (SELECT * FROM attempt WHERE submission_id=s.id ORDER BY revision DESC LIMIT 1) a ON true
    LEFT JOIN technical_review t ON t.attempt_id=a.id LEFT JOIN account reviewer ON reviewer.id=t.reviewer_id
    WHERE c.bounty_id=bid AND c.state='submitted'
$$;

CREATE FUNCTION resolution_context(proof text,bid uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM ops_guard(proof);
    RETURN (SELECT jsonb_build_object('bounty',b.id,'version',b.version,'status',b.status,'deadline',b.deadline,
        'spec',sp.id,'criteria',sp.requirements->'criteria','mode',p.mode,'issue',i.id,'issueVersion',i.version,
        'repoVersion',r.version,'grantVersion',g.version,'funding',f.id,'reward',f.reward_minor,'currency',f.currency,
        'winner',w.id,'beneficiary',w.beneficiary,'settlement',st.state,'candidates',resolution_candidates(b.id),
        'quarantine',EXISTS(SELECT FROM webhook_receipt WHERE disputed_issue=i.id),
        'dispute',EXISTS(SELECT FROM dispute WHERE funding_id=f.id),
        'sponsorEpoch',(SELECT version FROM account WHERE id=p.sponsor_id),
        'current',coalesce(b.status='active' AND f.state='confirmed' AND f.hold_reason IS NULL AND p.status='approved'
          AND f.spec_id=b.spec_id AND f.reward_minor=p.reward_minor AND mc.spec_id=sp.id AND mc.decision='Granted'
          AND g.authority_period=mc.authority_period AND g.repo_id=r.id AND g.user_id=mc.reviewer_id
          AND r.installation_id=mc.installation_id AND g.revoked_at IS NULL AND NOT g.uncertain
          AND g.checked_at>clock_timestamp()-interval '15 minutes' AND g.capability='admin'
          AND EXISTS(SELECT FROM github_public() pub WHERE pub.id=r.id)
          AND NOT EXISTS(SELECT FROM repository_grant x WHERE x.repo_id=r.id AND x.uncertain AND x.revoked_at IS NULL)
          AND EXISTS(SELECT FROM account x JOIN user_role u ON x.id=u.user_id WHERE x.id=p.sponsor_id
              AND x.status='active' AND u.role_name='Funder' AND u.revoked_at IS NULL)
          AND EXISTS(SELECT FROM user_role WHERE user_id=mc.reviewer_id AND role_name='Maintainer' AND revoked_at IS NULL),false))
        FROM bounty b JOIN proposal p ON p.id=b.proposal_id JOIN specification sp ON sp.id=b.spec_id
        JOIN issue i ON i.id=b.issue_id JOIN repository r ON r.id=i.repo_id JOIN funding f ON f.id=b.funding_id
        JOIN maintainer_consent mc ON mc.id=f.consent_id JOIN repository_grant g ON g.id=mc.grant_id
        LEFT JOIN winner_decision w ON w.bounty_id=b.id LEFT JOIN settlement st ON st.id=w.id WHERE b.id=bid);
END $$;

CREATE FUNCTION resolution_tag(ctx jsonb) RETURNS text LANGUAGE sql IMMUTABLE SET search_path=pg_catalog AS $$
    SELECT '"'||encode(sha256(convert_to(ctx::text,'UTF8')),'hex')||'"'
$$;

CREATE FUNCTION resolution_parties(bid uuid) RETURNS TABLE(uid uuid,kind text)
LANGUAGE sql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT p.sponsor_id,'sponsor' FROM proposal p JOIN bounty b ON b.proposal_id=p.id WHERE b.id=bid
    UNION SELECT mc.reviewer_id,'reviewer' FROM bounty b JOIN funding f ON f.id=b.funding_id
        JOIN maintainer_consent mc ON mc.id=f.consent_id WHERE b.id=bid
    UNION SELECT hunter_id,'hunter' FROM claim WHERE bounty_id=bid AND state='submitted'
    UNION SELECT t.reviewer_id,'reviewer' FROM technical_review t JOIN attempt a ON a.id=t.attempt_id
        JOIN submission s ON s.id=a.submission_id JOIN claim c ON c.id=s.claim_id WHERE c.bounty_id=bid
$$;

CREATE FUNCTION resolution_independent(bid uuid,person uuid) RETURNS boolean LANGUAGE sql STABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    WITH parties AS (SELECT p.*,a.person_ref FROM resolution_parties(bid) p JOIN account a ON a.id=p.uid)
    SELECT person IS NOT NULL AND NOT EXISTS(SELECT FROM parties WHERE person_ref IS NULL OR person_ref=person)
        AND NOT EXISTS(SELECT FROM parties x JOIN parties y USING(person_ref)
            WHERE x.kind<>y.kind OR (x.kind='hunter' AND x.uid<>y.uid))
        AND NOT EXISTS(SELECT FROM winner_decision WHERE bounty_id=bid AND person_ref=person)
        AND NOT EXISTS(SELECT FROM settlement s JOIN winner_decision w ON w.id=s.id
            WHERE w.bounty_id=bid AND s.person_ref=person)
$$;

CREATE FUNCTION resolution_release(cid uuid,ref uuid,evidence jsonb,trace uuid) RETURNS void
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE rev bigint;
BEGIN
    UPDATE claim SET released_at=clock_timestamp(),release_ref=ref,release_evidence=evidence,version=version+1
        WHERE id=cid AND state='submitted' AND released_at IS NULL RETURNING version INTO STRICT rev;
    PERFORM identity_event('claim.changed.v1',cid,rev,trace,5);
END $$;

CREATE FUNCTION resolution_authority(proof text,session_hash text,task text,att jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE live record; op operator;
BEGIN
    SELECT * INTO live FROM ops_live(proof,session_hash,false);
    IF NOT FOUND THEN RETURN NULL; END IF;
    SELECT * INTO STRICT op FROM operator WHERE id=live.uid;
    IF op.person_ref IS NULL OR (att->>'person')::uuid IS DISTINCT FROM op.person_ref
        OR att->>'sub' IS DISTINCT FROM op.subject OR att->>'enrollment' IS DISTINCT FROM op.credential_id::text
        OR att->>'sid' IS DISTINCT FROM live.sid::text OR att->>'purpose' IS DISTINCT FROM 'b12.'||task
        OR coalesce((att->>'exp')::bigint,0)<=extract(epoch FROM clock_timestamp())
        OR coalesce((att->>'auth_time')::bigint,0)<=extract(epoch FROM clock_timestamp())-300
        OR (CASE task WHEN 'resolve' THEN op.adjudicate WHEN 'release' THEN op.recover_commitment
            WHEN 'reserve' THEN live.role_label='Financial administrator'
            WHEN 'acknowledge' THEN live.role_label='Dispute administrator' ELSE false END) IS NOT TRUE
        THEN RETURN NULL; END IF;
    RETURN live.uid;
END $$;

-- B01 owns the enclosing operator command, replay receipt and audit.
CREATE FUNCTION resolution_command(proof text,session_hash text,task text,target uuid,att jsonb,
    expected text,body jsonb,observed timestamptz,ref uuid,trace uuid) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE uid uuid; person uuid; bid uuid; b bounty; f funding; ctx jsonb; entry jsonb; selected jsonb;
    findings jsonb; d dispute; chosen uuid; c claim; why text:=body->>'reason'; code text:=body->>'code';
BEGIN
    uid:=resolution_authority(proof,session_hash,task,att);
    IF uid IS NULL THEN RETURN 403; END IF;
    person:=(att->>'person')::uuid;
    IF nullif(btrim(why),'') IS NULL OR length(why)>2000 THEN RETURN 400; END IF;
    IF task='acknowledge' THEN
        SELECT * INTO d FROM dispute WHERE id=target FOR UPDATE;
        IF NOT FOUND THEN RETURN 404; END IF;
        IF resolution_tag(to_jsonb(d)) IS DISTINCT FROM expected THEN RETURN 412; END IF;
        IF d.acknowledgment IS NOT NULL THEN RETURN 409; END IF;
        IF NOT EXISTS(SELECT FROM account WHERE id=d.opened_by AND person_ref<>person FOR SHARE)
            OR resolution_authority(proof,session_hash,task,att) IS DISTINCT FROM uid THEN RETURN 403; END IF;
        UPDATE dispute SET acknowledgment=jsonb_build_object('operator',uid,'reason',why,'at',clock_timestamp(),
            'assurance',att),version=version+1 WHERE id=target;
        RETURN 200;
    END IF;
    IF task='reserve' THEN SELECT bounty_id INTO bid FROM winner_decision WHERE id=target;
    ELSIF task='release' THEN SELECT bounty_id INTO bid FROM claim WHERE id=target;
    ELSE bid:=target; END IF;
    IF bid IS NULL THEN RETURN 404; END IF;
    PERFORM resolution_lock(bid);
    PERFORM FROM account WHERE id IN (SELECT p.uid FROM resolution_parties(bid) p) ORDER BY id FOR SHARE;
    IF resolution_authority(proof,session_hash,task,att) IS DISTINCT FROM uid OR NOT resolution_independent(bid,person)
        THEN RETURN 403; END IF;
    ctx:=resolution_context(proof,bid);
    IF resolution_tag(ctx) IS DISTINCT FROM expected THEN RETURN 412; END IF;
    SELECT * INTO STRICT b FROM bounty WHERE id=bid;
    SELECT * INTO STRICT f FROM funding WHERE id=b.funding_id;
    IF task='release' THEN
        SELECT * INTO c FROM claim WHERE id=target AND state='submitted' AND released_at IS NULL;
        IF NOT FOUND THEN RETURN 409; END IF;
        SELECT value INTO STRICT entry FROM jsonb_array_elements(ctx->'candidates') WHERE value->>'claim'=target::text;
        IF (CASE code
            WHEN 'rejected' THEN b.deadline<=clock_timestamp() AND entry->>'decision'='rejected'
            WHEN 'changes' THEN b.deadline<=clock_timestamp() AND entry->>'decision'='changes'
            WHEN 'prolonged' THEN b.deadline+interval '7 days'<=clock_timestamp() AND entry->>'decision' IS NULL
            WHEN 'quarantine' THEN (ctx->>'quarantine')::boolean
            WHEN 'repository' THEN NOT EXISTS(SELECT FROM github_public() WHERE id=(SELECT repo_id FROM issue WHERE id=b.issue_id))
            WHEN 'closure' THEN entry->>'issueState'<>'open' AND att->>'hold'='closure'
            WHEN 'provider' THEN att->>'hold'='provider'
            ELSE false END) IS NOT TRUE THEN RETURN 409; END IF;
        PERFORM resolution_release(target,ref,jsonb_build_object('operator',uid,'reason',why,'code',code,'attestation',att),trace);
        RETURN 200;
    END IF;
    IF b.deadline>clock_timestamp() OR NOT (ctx->>'current')::boolean OR (ctx->>'quarantine')::boolean
        OR (ctx->>'dispute')::boolean THEN RETURN 410; END IF;
    IF observed IS NULL OR observed>clock_timestamp() OR observed<=clock_timestamp()-interval '60 seconds' THEN RETURN 503; END IF;
    FOR entry IN SELECT value FROM jsonb_array_elements(ctx->'candidates') LOOP
        IF entry->>'decision'='rejected' THEN CONTINUE; END IF;
        IF (entry->>'eligible')::boolean IS NOT TRUE THEN RETURN 409; END IF;
        IF task='resolve' THEN
            findings:=body->'findings'->(entry->>'review');
            IF jsonb_typeof(findings) IS DISTINCT FROM 'array' OR jsonb_array_length(findings)<>jsonb_array_length(ctx->'criteria')
                OR jsonb_array_length(findings)=0 OR EXISTS(SELECT FROM jsonb_array_elements(findings)
                    WHERE jsonb_typeof(value)<>'string' OR btrim(value#>>'{}')='') THEN RETURN 400; END IF;
            IF entry->>'review'=body->>'review' THEN selected:=entry; END IF;
        END IF;
    END LOOP;
    IF task='resolve' THEN
        IF selected IS NULL OR ctx->>'winner' IS NOT NULL OR body->'tie' IS DISTINCT FROM 'false'::jsonb
            OR (SELECT count(*) FROM jsonb_object_keys(body->'findings')) <>
               (SELECT count(*) FROM jsonb_array_elements(ctx->'candidates') x WHERE x->>'decision'='accepted')
            OR EXISTS(SELECT FROM jsonb_array_elements(ctx->'candidates') e WHERE e->>'decision'='accepted'
                AND e<>selected AND body->'findings'->(e->>'review')=body->'findings'->(selected->>'review')) THEN RETURN 409; END IF;
        INSERT INTO winner_decision(id,bounty_id,claim_id,review_id,authority,person_ref,funding_id,beneficiary,candidates,findings,assurance)
            VALUES(ref,bid,(selected->>'claim')::uuid,(selected->>'review')::uuid,uid,person,f.id,
                (selected->>'hunter')::uuid,ctx,body,att);
        PERFORM identity_event('winner_decision.changed.v1',ref,1,trace,5);
        FOR c IN SELECT * FROM claim WHERE bounty_id=bid AND state='submitted' AND released_at IS NULL LOOP
            PERFORM resolution_release(c.id,gen_random_uuid(),jsonb_build_object('winnerDecision',ref,'operator',uid),trace);
        END LOOP;
    ELSIF task='reserve' THEN
        IF NOT EXISTS(SELECT FROM winner_decision w JOIN operator o ON o.id=w.authority
            WHERE w.id=target AND w.person_ref=o.person_ref AND o.adjudicate AND NOT o.disabled FOR SHARE OF o)
            THEN RETURN 403; END IF;
        IF ctx->>'winner' IS DISTINCT FROM target::text OR ctx->>'settlement' IS NOT NULL THEN RETURN 409; END IF;
        INSERT INTO settlement(id,winner_id,approver_id,person_ref,assurance,authorized_minor,state)
            VALUES(target,target,uid,person,att||jsonb_build_object('reason',why),f.reward_minor,'authorized');
        PERFORM resolution_post(f,'reserve',trace);
        PERFORM identity_event('settlement.changed.v1',target,1,trace,5);
    ELSE RETURN 403; END IF;
    RETURN 200;
END $$;

CREATE FUNCTION resolution_settle(wid uuid,next_state text,trace uuid) RETURNS void
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE rev bigint;
BEGIN
    UPDATE settlement SET state=next_state,version=version+1 WHERE id=wid RETURNING version INTO STRICT rev;
    PERFORM identity_event('settlement.changed.v1',wid,rev,trace,5);
END $$;

-- Called by the simulation dispatcher before any provider interaction.
CREATE FUNCTION resolution_dispatch(proof text,bid uuid,expected text,observed timestamptz,trace uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE ctx jsonb; w winner_decision; s settlement; po payout; key_id uuid:=gen_random_uuid();
BEGIN
    PERFORM ops_guard(proof);
    PERFORM resolution_lock(bid);
    SELECT * INTO STRICT w FROM winner_decision WHERE bounty_id=bid;
    SELECT * INTO STRICT s FROM settlement WHERE id=w.id FOR UPDATE;
    PERFORM FROM account WHERE id IN (SELECT uid FROM resolution_parties(bid)) ORDER BY id FOR SHARE;
    ctx:=resolution_context(proof,bid);
    IF resolution_tag(ctx) IS DISTINCT FROM expected OR s.state<>'authorized'
        OR NOT (ctx->>'current')::boolean OR (ctx->>'quarantine')::boolean OR (ctx->>'dispute')::boolean
        OR observed IS NULL OR observed<=clock_timestamp()-interval '60 seconds' OR observed>clock_timestamp()
        OR EXISTS(SELECT FROM jsonb_array_elements(ctx->'candidates') e
            WHERE e->>'decision' IS DISTINCT FROM 'rejected' AND (e->>'eligible')::boolean IS NOT TRUE)
        OR EXISTS(SELECT FROM resolution_parties(bid) p JOIN account a ON p.uid=a.id
            WHERE a.person_ref IS NULL OR a.person_ref IN (w.person_ref,s.person_ref))
        OR NOT EXISTS(SELECT FROM operator WHERE id=w.authority AND NOT disabled AND adjudicate
            AND person_ref=w.person_ref FOR SHARE)
        OR NOT EXISTS(SELECT FROM operator WHERE id=s.approver_id AND NOT disabled
            AND grants->>0='Financial administrator' AND person_ref=s.person_ref FOR SHARE)
        THEN RETURN NULL; END IF;
    INSERT INTO payout(id,settlement_id,execution_key,provider_ref,state)
        VALUES(gen_random_uuid(),w.id,key_id,'sim-out-'||key_id,'pending') RETURNING * INTO po;
    PERFORM resolution_settle(w.id,'processing',trace);
    PERFORM identity_event('payout.changed.v1',po.id,1,trace,5);
    PERFORM resolution_audit('payout.dispatch','payout:'||po.id,trace);
    RETURN jsonb_build_object('payout',po.id,'execution',key_id,'provider','sim-out','reference',po.provider_ref,
        'winner',w.id,'settlement',s.id,'beneficiary',w.beneficiary,'funding',w.funding_id,
        'amount',s.authorized_minor,'currency','USD');
END $$;

-- The callback and observation channels use independent verification keys.
-- A callback cannot select the observation channel.
CREATE FUNCTION resolution_receive(proof text,independent boolean,delivery uuid,digest text,
    ev jsonb,trace uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE po payout; w winner_decision; f funding; b bounty; s settlement; previous webhook_receipt;
    channel text:=CASE WHEN independent THEN 'payout-observation' ELSE 'payout-sim' END;
    outcome text:=ev->>'state'; movement_id uuid:=(ev->>'movement')::uuid;
    rid uuid:=gen_random_uuid(); discrepancy boolean; exceptional boolean; rev bigint;
BEGIN
    PERFORM ops_guard(proof);
    SELECT wd.* INTO STRICT w FROM winner_decision wd JOIN payout x ON x.settlement_id=wd.id WHERE x.id=(ev->>'payout')::uuid;
    PERFORM resolution_lock(w.bounty_id);
    SELECT * INTO STRICT b FROM bounty WHERE id=w.bounty_id;
    SELECT * INTO STRICT s FROM settlement WHERE id=w.id FOR UPDATE;
    SELECT * INTO STRICT po FROM payout WHERE settlement_id=w.id FOR UPDATE;
    SELECT * INTO STRICT f FROM funding WHERE id=w.funding_id;
    IF outcome IS NULL OR outcome NOT IN ('completed','failed','unknown','pending')
        OR (outcome='completed')<>(movement_id IS NOT NULL)
        OR ev->>'event' IS DISTINCT FROM delivery::text OR ev->>'provider' IS DISTINCT FROM 'sim-out'
        OR ev->>'reference' IS DISTINCT FROM po.provider_ref OR ev->>'execution' IS DISTINCT FROM po.execution_key::text
        OR ev->>'settlement' IS DISTINCT FROM s.id::text OR ev->>'winner' IS DISTINCT FROM w.id::text
        OR ev->>'beneficiary' IS DISTINCT FROM w.beneficiary::text OR ev->>'funding' IS DISTINCT FROM f.id::text
        OR ev->>'amount' IS DISTINCT FROM f.reward_minor::text OR ev->>'currency' IS DISTINCT FROM 'USD'
        OR (ev->>'observedAt')::timestamptz IS NULL OR (ev->>'observedAt')::timestamptz<po.created_at
        OR (ev->>'observedAt')::timestamptz>clock_timestamp() THEN RETURN NULL; END IF;
    PERFORM pg_advisory_xact_lock(hashtextextended(channel||':'||delivery,0));
    IF movement_id IS NOT NULL THEN
        PERFORM pg_advisory_xact_lock(hashtextextended('movement:'||movement_id,0));
    END IF;
    SELECT * INTO previous FROM webhook_receipt WHERE provider=channel AND delivery_id=delivery::text;
    IF FOUND AND previous.body_digest=digest THEN RETURN previous.id; END IF;
    exceptional:=independent AND po.state='failed' AND outcome='completed' AND EXISTS(
        SELECT FROM webhook_receipt r WHERE r.payout_id=po.id AND r.provider='payout-sim' AND r.conflict
        AND r.event_name='completed' AND r.observation->>'movement'=movement_id::text
        AND (r.observation->>'observedAt')::timestamptz<=(ev->>'observedAt')::timestamptz);
    discrepancy:=previous.id IS NOT NULL OR (po.state='failed' AND outcome='completed')
        OR (po.state='completed' AND (outcome='failed' OR outcome='completed' AND movement_id<>po.movement))
        OR EXISTS(SELECT FROM payout WHERE movement=movement_id AND id<>po.id);
    INSERT INTO webhook_receipt(id,provider,delivery_id,body_digest,payload_cipher,status,event_name,
        conflict,disputed_issue,payout_id,observation)
        VALUES(rid,channel,delivery::text||CASE WHEN previous.id IS NULL THEN '' ELSE ':'||digest END,
            digest,''::bytea,CASE WHEN discrepancy THEN 'dead' ELSE 'done' END,outcome,
            discrepancy,CASE WHEN discrepancy THEN b.issue_id END,po.id,ev)
        ON CONFLICT(provider,delivery_id) DO NOTHING;
    IF NOT FOUND THEN RETURN NULL; END IF;
    PERFORM resolution_audit(CASE WHEN discrepancy THEN 'payout.discrepancy' WHEN independent THEN 'payout.observe'
        ELSE 'payout.callback' END,'webhook_receipt:'||rid,trace);
    IF previous.id IS NOT NULL OR (discrepancy AND NOT exceptional) OR po.state='completed'
        OR (po.state='failed' AND NOT exceptional) OR outcome IN ('pending',po.state)
        OR EXISTS(SELECT FROM payout WHERE movement=movement_id AND id<>po.id)
        OR EXISTS(SELECT FROM webhook_receipt r WHERE r.payout_id=po.id AND r.id<>rid
            AND (r.observation->>'observedAt')::timestamptz>(ev->>'observedAt')::timestamptz
            AND r.event_name IN ('completed','failed'))
        THEN RETURN rid; END IF;
    UPDATE payout SET state=outcome,version=version+1,movement=movement_id WHERE id=po.id RETURNING version INTO rev;
    PERFORM identity_event('payout.changed.v1',po.id,rev,trace,5);
    IF outcome='completed' THEN
        IF s.state='held' THEN PERFORM resolution_settle(s.id,'processing',trace); END IF;
        PERFORM resolution_settle(s.id,'completed',trace);
        PERFORM resolution_post(f,'payout',trace);
    ELSIF s.state='processing' THEN PERFORM resolution_settle(s.id,'held',trace); END IF;
    RETURN rid;
END $$;

CREATE FUNCTION resolution_close(proof text,bid uuid,trace uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE b bounty; rev bigint;
BEGIN
    PERFORM ops_guard(proof);
    PERFORM resolution_lock(bid);
    SELECT * INTO STRICT b FROM bounty WHERE id=bid;
    IF b.deadline>clock_timestamp() OR b.status='closed'
        OR EXISTS(SELECT FROM webhook_receipt WHERE disputed_issue=b.issue_id)
        OR EXISTS(SELECT FROM dispute WHERE funding_id=b.funding_id)
        OR EXISTS(SELECT FROM claim WHERE bounty_id=bid AND (state='active' OR state='submitted' AND released_at IS NULL))
        OR EXISTS(SELECT FROM queue_entry WHERE bounty_id=bid AND state IN ('offered','waiting'))
        OR EXISTS(SELECT FROM funding f JOIN specification sp ON sp.id=f.spec_id JOIN proposal p ON p.id=sp.proposal_id
            WHERE p.issue_id=b.issue_id AND f.id<>b.funding_id AND f.state<>'failed')
        OR NOT EXISTS(SELECT FROM winner_decision w JOIN settlement s ON s.id=w.id JOIN payout po ON po.settlement_id=s.id
            JOIN journal j ON j.operation_key='payout:'||w.funding_id
            WHERE w.bounty_id=bid AND s.state='completed' AND po.state='completed') THEN RETURN false; END IF;
    UPDATE bounty SET status='closed',version=version+1 WHERE id=bid RETURNING version INTO rev;
    PERFORM identity_event('bounty.changed.v1',bid,rev,trace,5);
    PERFORM resolution_audit('resolution.close','bounty:'||bid,trace);
    RETURN true;
END $$;

CREATE FUNCTION resolution_report(proof text,token_hash text,area text,target uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE live record; result jsonb;
BEGIN
    SELECT * INTO live FROM ops_live(proof,token_hash,false);
    IF NOT FOUND THEN RETURN NULL; END IF;
    IF area='disputes' AND live.role_label='Dispute administrator' THEN
        SELECT jsonb_agg(jsonb_build_object('id',id,'title','Dispute','status',state,'version',version,
            'fields',jsonb_build_object('tag',resolution_tag(to_jsonb(d)),'acknowledged',(acknowledgment IS NOT NULL)::text)))
        INTO result FROM (SELECT * FROM dispute WHERE target IS NULL OR id=target ORDER BY created_at DESC,id LIMIT 100) d;
    ELSIF live.role_label='Financial administrator' AND area IN ('settlements','winners','transactions','payouts','ledger','reconciliation','refunds') THEN
        SELECT jsonb_agg(jsonb_build_object('id',coalesce(w.id,f.id),'title','Simulated '||area,
            'status',coalesce(st.state,CASE WHEN w.id IS NOT NULL THEN 'eligible' WHEN b.id IS NOT NULL THEN 'unresolved' ELSE f.state END),
            'version',coalesce(st.version,f.version),'fields',jsonb_strip_nulls(jsonb_build_object(
            'tag',CASE WHEN w.id IS NOT NULL THEN resolution_tag(resolution_context(proof,b.id)) END,
            'bounty',b.id::text,'winner',w.id::text,'payout',po.state,'reward',f.reward_minor::text,
            'allocation',CASE WHEN st.state='completed' THEN 'paid' WHEN st.id IS NOT NULL THEN 'payable' WHEN b.id IS NOT NULL THEN 'obligation' WHEN f.state='confirmed' THEN 'unallocated' END,
            'fundingDiscrepancy',(EXISTS(SELECT FROM webhook_receipt WHERE disputed_issue=p.issue_id
                AND disputed_funding IS NOT NULL))::text,
            'multipleMovements',(SELECT (count(DISTINCT observation->>'movement')>1)::text FROM webhook_receipt
                WHERE payout_id=po.id AND event_name='completed'),
            'reserved',(st.id IS NOT NULL AND st.state<>'completed')::text,
            'posted',(EXISTS(SELECT FROM journal WHERE operation_key='payout:'||f.id))::text,
            'quarantine',(EXISTS(SELECT FROM webhook_receipt WHERE disputed_issue=p.issue_id))::text,
            'contradiction',(EXISTS(SELECT FROM webhook_receipt WHERE payout_id=po.id AND conflict))::text,
            'independentMovement',(EXISTS(SELECT FROM webhook_receipt WHERE payout_id=po.id AND provider='payout-observation'
                AND observation->>'movement'=po.movement::text))::text,
            'refund','deferred'))))
        INTO result FROM (SELECT x.* FROM funding x WHERE target IS NULL OR x.id=target OR x.id IN
            (SELECT funding_id FROM winner_decision WHERE id=target) ORDER BY x.created_at DESC,x.id LIMIT 100) f
        JOIN specification sp ON sp.id=f.spec_id JOIN proposal p ON p.id=sp.proposal_id
        LEFT JOIN bounty b ON b.funding_id=f.id LEFT JOIN winner_decision w ON w.bounty_id=b.id
        LEFT JOIN settlement st ON st.id=w.id LEFT JOIN payout po ON po.settlement_id=st.id;
    END IF;
    RETURN coalesce(result,'[]');
END $$;

CREATE OR REPLACE FUNCTION finance_read(proof text,uid uuid,sid uuid,kind text,fid uuid,words text,facet text,
    newest boolean,lim int,off_no int) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE result jsonb;
BEGIN
    PERFORM identity_guard(proof);
    PERFORM FROM browser_session bs JOIN account a ON a.id=bs.user_id JOIN user_role u
        ON u.user_id=a.id AND u.role_name=bs.active_role WHERE bs.id=sid AND a.id=uid AND a.status='active'
        AND bs.revoked_at IS NULL AND bs.expires_at>clock_timestamp() AND bs.absolute_end>clock_timestamp()
        AND u.revoked_at IS NULL AND (kind='transactions' OR bs.active_role='Funder') FOR SHARE;
    IF NOT FOUND OR lim NOT BETWEEN 1 AND 101 OR off_no<0 THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
    WITH entries AS (
        SELECT CASE WHEN kind='projects' THEN p.id ELSE f.id END item_id,
            CASE WHEN kind='projects' THEN p.created_at ELSE f.created_at END stamp,
            CASE WHEN kind='projects' THEN jsonb_strip_nulls(jsonb_build_object('id',p.id,'title',s.title,
                'proposal',proposal_view(p,s),'funding',CASE WHEN f.id IS NOT NULL THEN finance_payment(f,p.id)||jsonb_strip_nulls(jsonb_build_object('settlementState',
                    (SELECT st.state FROM winner_decision w JOIN settlement st ON st.id=w.id WHERE w.funding_id=f.id),
                    'bountyState',(SELECT status FROM bounty WHERE funding_id=f.id))) END))
                ELSE finance_payment(f,p.id)||jsonb_strip_nulls(jsonb_build_object('settlementState',
                    (SELECT st.state FROM winner_decision w JOIN settlement st ON st.id=w.id WHERE w.funding_id=f.id),
                    'bountyState',(SELECT status FROM bounty WHERE funding_id=f.id))) END item
        FROM proposal p JOIN specification s ON s.proposal_id=p.id
        LEFT JOIN LATERAL (SELECT x.* FROM funding x WHERE x.spec_id=s.id
            ORDER BY x.created_at DESC,x.id DESC LIMIT CASE WHEN kind='projects' THEN 1 END) f ON true
        WHERE p.sponsor_id=uid AND (kind='projects' OR f.id IS NOT NULL)
            AND (fid IS NULL OR f.id=fid) AND strpos(lower(s.title),lower(words))>0
            AND (facet IS NULL OR facet=CASE WHEN kind='projects' THEN p.status ELSE f.state END)
            AND (kind<>'projects' OR EXISTS(SELECT FROM github_public() r JOIN issue i ON i.repo_id=r.id
                WHERE i.id=p.issue_id AND i.status='open' AND NOT EXISTS
                    (SELECT FROM repository_grant g WHERE g.repo_id=r.id AND g.uncertain AND g.revoked_at IS NULL)))
        UNION ALL
        SELECT po.id,po.created_at,jsonb_build_object('id',po.id,'state',po.state,'version',po.version,
            'kind','payout','occurredAt',po.created_at,'amount',jsonb_build_object('currency','USD','minorUnits',f.reward_minor),
            'reward',jsonb_build_object('currency','USD','minorUnits',f.reward_minor),
            'fee',jsonb_build_object('currency','USD','minorUnits',f.fee_minor))
        FROM payout po JOIN winner_decision w ON w.id=po.settlement_id JOIN funding f ON f.id=w.funding_id
        JOIN specification sp ON sp.id=f.spec_id
        WHERE kind='transactions' AND w.beneficiary=uid AND (facet IS NULL OR facet=po.state)
            AND strpos(lower(sp.title),lower(words))>0
    ), page AS (
        SELECT * FROM entries ORDER BY CASE WHEN newest THEN stamp END DESC,stamp,item_id LIMIT lim OFFSET off_no
    )
    SELECT jsonb_build_object(
        'revision',(SELECT md5(coalesce(string_agg(item::text,',' ORDER BY item_id),'')) FROM entries),
        'items',coalesce(jsonb_agg(item ORDER BY CASE WHEN newest THEN stamp END DESC,stamp,item_id),'[]'))
        INTO result FROM page;
    RETURN result;
END $$;


CREATE FUNCTION resolution_bounty(proof text,wid uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM ops_guard(proof);
    RETURN (SELECT bounty_id FROM winner_decision WHERE id=wid);
END $$;

DO $$
DECLARE fn record;
BEGIN
    FOR fn IN SELECT oid::regprocedure signature,prosecdef FROM pg_proc
        WHERE pronamespace='mergebase'::regnamespace AND proname LIKE 'resolution\_%' LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn.signature);
        IF fn.prosecdef OR fn.signature::text LIKE '%resolution_tag(jsonb)' THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn.signature,current_database()||'_app');
        END IF;
    END LOOP;
END $$;
