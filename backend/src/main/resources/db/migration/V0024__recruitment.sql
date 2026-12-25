SET LOCAL lock_timeout='3s';

CREATE TABLE recruitment_consent (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id) unique,
  granted boolean NOT NULL,
  revoked_at timestamptz, CHECK(granted = (revoked_at IS NULL))
);

-- recruitment
CREATE TABLE collection (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  org_id uuid NOT NULL REFERENCES organization(id),
  title text NOT NULL,
  description text NOT NULL,
  archived boolean NOT NULL,
  unique(id,org_id)
);

-- recruitment
CREATE TABLE candidate (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  org_id uuid NOT NULL REFERENCES organization(id),
  user_id uuid NOT NULL REFERENCES account(id),
  saved boolean NOT NULL,
  compared boolean NOT NULL,
  unique(org_id,user_id)
);

-- recruitment
CREATE TABLE collection_member (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  collection_id uuid NOT NULL REFERENCES collection(id),
  org_id uuid NOT NULL REFERENCES organization(id),
  user_id uuid NOT NULL REFERENCES account(id),
  foreign key(collection_id,org_id) references collection(id,org_id),
  foreign key(org_id,user_id) references candidate(org_id,user_id),
  unique(collection_id,user_id)
);

-- recruitment
CREATE TABLE interest (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  org_id uuid NOT NULL REFERENCES organization(id),
  consent_version bigint NOT NULL CHECK(consent_version>0),
  sender_id uuid NOT NULL REFERENCES account(id),
  recipient_id uuid NOT NULL REFERENCES account(id),
  title text NOT NULL,
  message text NOT NULL,
  status text NOT NULL CHECK(status IN ('sent','accepted','declined','withdrawn')),
  stage text CHECK(stage IN ('Accepted','Discussion','Evaluation preview','Closed')),
  sender_role text NOT NULL CHECK(sender_role IN ('owner','recruiter')),
  responded_at timestamptz,
  CHECK ((status='accepted') = (stage IS NOT NULL)),
  UNIQUE(org_id,recipient_id),
  foreign key(org_id,sender_id) references membership(org_id,user_id)
);

ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('interest.changed.v1','recruitment_consent.changed.v1','profile.changed.v1','evidence.changed.v1','audit.recorded.v1','account.changed.v1','session.revoked.v1',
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
        IF NEW.event_type='interest.changed.v1' AND EXISTS
            (SELECT FROM interest WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='recruitment_consent.changed.v1' AND EXISTS
            (SELECT FROM recruitment_consent WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='profile.changed.v1' AND EXISTS
            (SELECT FROM developer_profile WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='evidence.changed.v1' AND EXISTS
            (SELECT FROM evidence WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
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

CREATE UNIQUE INDEX recruitment_title ON collection(org_id,lower(btrim(title))) WHERE NOT archived;
CREATE INDEX recruitment_order ON recruitment_consent(created_at,id) WHERE granted;
CREATE INDEX recruitment_inbox ON interest(recipient_id,created_at,id);
CREATE INDEX recruitment_outreach ON interest(org_id,created_at,id);
CREATE INDEX recruitment_compare ON candidate(org_id,created_at,id) WHERE compared;
CREATE INDEX recruitment_revisions ON audit_event(org_id,action)
    WHERE outcome='SUCCESS' AND action IN ('recruitment.save','recruitment.remove','recruitment.compare','recruitment.exclude');
CREATE INDEX recruitment_members ON collection_member(org_id,user_id);
REVOKE ALL ON recruitment_consent,collection,candidate,collection_member,interest FROM PUBLIC;

CREATE FUNCTION recruitment_history() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
    IF TG_OP='DELETE' OR NEW.version<>OLD.version+1 OR NEW.id<>OLD.id OR NEW.created_at<>OLD.created_at THEN
        RAISE EXCEPTION 'Invalid recruitment transition';
    END IF;
    IF TG_TABLE_NAME='interest' THEN
        IF (to_jsonb(NEW)-ARRAY['version','stage','status','responded_at']) IS DISTINCT FROM
           (to_jsonb(OLD)-ARRAY['version','stage','status','responded_at'])
           OR NOT ((OLD.status='sent' AND NEW.status IN ('accepted','declined','withdrawn')
                AND (NEW.status<>'accepted' OR NEW.stage='Accepted'))
            OR (OLD.status='accepted' AND OLD.stage<>'Closed' AND NEW.status='accepted'
                AND NEW.stage<>OLD.stage AND NEW.responded_at IS NOT DISTINCT FROM OLD.responded_at)) THEN
            RAISE EXCEPTION 'Protected introduction';
        END IF;
    ELSIF TG_TABLE_NAME='recruitment_consent' THEN
        IF OLD.user_id<>NEW.user_id OR OLD.granted=NEW.granted THEN RAISE EXCEPTION 'Invalid consent'; END IF;
    ELSIF TG_TABLE_NAME='collection' THEN
        IF OLD.archived OR NEW.org_id<>OLD.org_id THEN RAISE EXCEPTION 'Archived collection'; END IF;
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER interest_history BEFORE UPDATE OR DELETE ON interest FOR EACH ROW EXECUTE FUNCTION recruitment_history();
CREATE TRIGGER consent_history BEFORE UPDATE OR DELETE ON recruitment_consent FOR EACH ROW EXECUTE FUNCTION recruitment_history();
CREATE TRIGGER collection_history BEFORE UPDATE OR DELETE ON collection FOR EACH ROW EXECUTE FUNCTION recruitment_history();

CREATE VIEW recruitment_visible AS
SELECT p.user_id,p.slug,c.version,c.created_at,c.id
FROM developer_profile p JOIN recruitment_consent c USING(user_id)
JOIN account a ON a.id=p.user_id JOIN user_role r ON r.user_id=a.id
WHERE r.role_name='Hunter' AND r.revoked_at IS NULL AND p.published AND c.granted AND a.status='active';

CREATE VIEW recruitment_staff AS
SELECT m.org_id,m.user_id,m.seat,o.label FROM membership m JOIN organization o ON o.id=m.org_id
JOIN account a ON a.id=m.user_id JOIN user_role r ON r.user_id=a.id
WHERE o.verification='verified' AND btrim(o.profile->>'name')<>'' AND m.active AND m.seat IN ('owner','recruiter')
AND a.status='active' AND r.role_name='Company' AND r.revoked_at IS NULL;

CREATE VIEW recruitment_current AS
SELECT i.*,v.slug,s.label FROM interest i JOIN recruitment_visible v
ON v.user_id=i.recipient_id AND v.version=i.consent_version
JOIN recruitment_staff s ON s.org_id=i.org_id AND s.user_id=i.sender_id;

CREATE FUNCTION recruitment_card(p developer_profile) RETURNS jsonb LANGUAGE plpgsql STABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE card jsonb:=reputation_card(p,false,false)-ARRAY['subject','featured','dimensions','connection'];
    items jsonb; experience bigint;
BEGIN
    IF card ? 'work' THEN
        WITH disclosed AS (SELECT * FROM reputation_work(p.user_id) WHERE visible ORDER BY accepted DESC,eid LIMIT 100)
        SELECT coalesce(jsonb_agg(jsonb_build_object('repository',repository,'title',title,'at',accepted,
            'skills','[]'::jsonb,'context','') ORDER BY accepted DESC,eid),'[]'),count(DISTINCT rid)
        INTO items,experience FROM disclosed;
        card:=card||jsonb_build_object('work',items,'repositoryExperience',experience);
    END IF;
    RETURN card;
END $$;

CREATE FUNCTION recruitment_owner(secret text,uid uuid,sid uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT jsonb_set(snapshot,'{body}',(snapshot->'body')||jsonb_build_object(
        'recruiters',EXISTS(SELECT FROM recruitment_visible WHERE user_id=uid),
        'recruitmentGranted',coalesce(c.granted,false),'consentVersion',coalesce(c.version,0)))
    FROM reputation_snapshot(secret,uid,sid,NULL,false) snapshot
    LEFT JOIN recruitment_consent c ON c.user_id=uid
$$;

CREATE FUNCTION recruitment_intro(i recruitment_current,staff boolean) RETURNS jsonb LANGUAGE sql STABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT jsonb_strip_nulls(jsonb_build_object('id',i.id,'organization',i.label,'title',i.title,
        'message',i.message,'version',i.version,'status',i.status,'senderRole',i.sender_role,
        'sentAt',i.created_at,'updatedAt',i.responded_at,'stage',CASE WHEN staff THEN i.stage END,
        'candidate',CASE WHEN staff THEN i.slug END))
$$;

CREATE FUNCTION recruitment_access(uid uuid,sid uuid,tenant uuid) RETURNS boolean LANGUAGE sql STABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT reputation_member(uid,sid) AND EXISTS(SELECT FROM browser_session WHERE id=sid
        AND active_role=CASE WHEN tenant IS NULL THEN 'Hunter' ELSE 'Company' END)
        AND (tenant IS NULL OR EXISTS(SELECT FROM recruitment_staff WHERE org_id=tenant AND user_id=uid))
$$;

CREATE FUNCTION recruitment_lists(tenant uuid,viewer uuid) RETURNS TABLE(ref uuid,stamp timestamptz,item jsonb,part bigint)
LANGUAGE sql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
    WITH lists AS (
        SELECT id,created_at,title,description,archived,version,'custom' AS kind FROM collection WHERE org_id=tenant
        UNION ALL
        SELECT md5(tenant::text||k)::uuid,o.created_at,initcap(k),'',false,
            (SELECT count(*) FROM audit_event WHERE org_id=tenant AND outcome='SUCCESS'
                AND action IN ('recruitment.save','recruitment.remove','recruitment.compare','recruitment.exclude')
                AND (action IN ('recruitment.save','recruitment.remove'))=(k='saved')),k
        FROM organization o CROSS JOIN unnest(ARRAY['saved','comparison']) k WHERE o.id=tenant)
    SELECT l.id,l.created_at,jsonb_build_object('id',l.id,'kind',l.kind,'title',l.title,
        'description',l.description,'archived',l.archived,'version',l.version,'candidates',
        coalesce(chunk.members,'[]'::jsonb)),coalesce(chunk.part,0)
    FROM lists l LEFT JOIN LATERAL (
        SELECT part,jsonb_agg(slug ORDER BY slug) AS members FROM (
            SELECT v.slug,(row_number() OVER (ORDER BY v.slug)-1)/240 AS part
            FROM candidate c JOIN recruitment_visible v USING(user_id)
              WHERE c.org_id=tenant AND c.user_id<>viewer AND NOT l.archived AND
                CASE l.kind WHEN 'saved' THEN c.saved WHEN 'comparison' THEN c.compared
                ELSE EXISTS(SELECT FROM collection_member m WHERE m.org_id=tenant AND m.collection_id=l.id
                     AND m.user_id=c.user_id) END
        ) eligible GROUP BY part
    ) chunk ON true
$$;

CREATE FUNCTION recruitment_matches(item jsonb,terms text[],filters jsonb) RETURNS boolean LANGUAGE plpgsql
IMMUTABLE SET search_path=pg_catalog AS $$
DECLARE k text; choices jsonb; term text; doc text;
BEGIN
    doc:=lower(concat_ws(' ',item->>'name',item->>'headline',item->>'bio',item->>'title',item->>'description',
        item->>'organization',item->>'message',(SELECT string_agg(value,' ') FROM jsonb_array_elements_text(item->'skills')),
        (SELECT string_agg(concat_ws(' ',w->>'title',w->>'repository'),' ') FROM jsonb_array_elements(item->'work') w)));
    FOREACH term IN ARRAY terms LOOP
        IF strpos(doc,lower(term))=0 THEN RETURN false; END IF;
    END LOOP;
    FOR k,choices IN SELECT * FROM jsonb_each(filters) LOOP
        IF NOT coalesce(CASE k
            WHEN 'skill' THEN EXISTS(SELECT FROM jsonb_array_elements_text(item->'skills') WHERE choices ? lower(value))
            WHEN 'repository' THEN EXISTS(SELECT FROM jsonb_array_elements(item->'work') w WHERE choices ? lower(w->>'repository'))
            WHEN 'work' THEN choices ? (coalesce(jsonb_array_length(item->'work'),0)>0)::text
            WHEN 'selfReported' THEN choices ? (coalesce(jsonb_array_length(item->'skills'),0)>0)::text
            WHEN 'learning' THEN choices ? (coalesce((item#>>'{learning,modules}')::int,0)>0)::text
            WHEN 'assessment' THEN choices ? (coalesce((item#>>'{learning,passed}')::int,0)>0)::text
            WHEN 'practice' THEN choices ? (coalesce((item#>>'{learning,practice}')::int,0)>0)::text
            ELSE choices ? lower(item->>k) END,false) THEN RETURN false; END IF;
    END LOOP;
    RETURN true;
END $$;

CREATE FUNCTION recruitment_page(secret text,uid uuid,sid uuid,tenant uuid,op text,params jsonb)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE ascending_order boolean:=params->>'sort'='oldest'; result jsonb;
BEGIN
    PERFORM identity_guard(secret);
    IF NOT recruitment_access(uid,sid,tenant) OR (op='inbox')<>(tenant IS NULL) THEN RETURN NULL; END IF;
    WITH pool AS (
        SELECT v.id,v.created_at,recruitment_card(p)||jsonb_build_object('_binding',v.version) AS item,0::bigint AS part FROM recruitment_visible v
            JOIN developer_profile p ON p.user_id=v.user_id WHERE op='talent' AND v.user_id<>uid
        UNION ALL SELECT * FROM recruitment_lists(tenant,uid) WHERE op='collections'
        UNION ALL SELECT i.id,i.created_at,recruitment_intro(i,tenant IS NOT NULL),0 FROM recruitment_current i
            WHERE (op='outreach' AND i.org_id=tenant AND i.recipient_id<>uid)
                OR (op='inbox' AND i.recipient_id=uid))
    SELECT coalesce(jsonb_agg(page.item),'[]') INTO result FROM (
        SELECT item FROM pool WHERE created_at < to_timestamp(((params->>'snapshot')::bigint+1)/1000.0)
            AND recruitment_matches(item,ARRAY(SELECT jsonb_array_elements_text(params->'terms')),params->'filters')
        ORDER BY CASE WHEN ascending_order THEN created_at END,created_at DESC,id,part
        LIMIT (params->>'limit')::int+1 OFFSET (params->>'offset')::int) page;
    RETURN jsonb_build_object('items',result,'revision',(SELECT coalesce(sum(version),0) FROM collection WHERE org_id=tenant));
END $$;

-- Lock participants in account order, then their sessions, organization and membership.
CREATE FUNCTION recruitment_command(secret text,uid uuid,sid uuid,tenant uuid,op text,rid uuid,
    input jsonb,trace uuid,apply_change boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE who uuid; org uuid:=tenant; sender uuid; consent recruitment_consent; intro interest;
    action_name text:=input->>'action'; list_id uuid:=(input->>'collectionId')::uuid; entry candidate;
    victim uuid; result jsonb; title_value text:=input->>'title'; msg text:=input->>'message';
    flag boolean; kind text; target_id uuid; revision bigint; selected boolean;
BEGIN
    PERFORM identity_guard(secret);
    IF op NOT IN ('discoverability','respond','advance','send','shortlist') THEN RETURN NULL; END IF;
    IF (tenant IS NULL) IS DISTINCT FROM (op IN ('discoverability','respond')) THEN RETURN NULL; END IF;
    IF op IN ('respond','advance') THEN
        SELECT recipient_id,org_id,sender_id INTO who,org,sender FROM interest WHERE id=rid
            AND CASE WHEN tenant IS NULL THEN recipient_id=uid ELSE org_id=tenant AND recipient_id<>uid END;
        IF NOT FOUND THEN RETURN NULL; END IF;
    ELSIF input ? 'slug' THEN
        SELECT user_id INTO who FROM developer_profile WHERE slug=input->>'slug' AND user_id<>uid;
        IF NOT FOUND THEN RETURN NULL; END IF;
    END IF;
    PERFORM 1 FROM account WHERE id IN (uid,who,sender) OR id IN
        (SELECT user_id FROM candidate WHERE org_id=org AND compared AND action_name='compare')
        ORDER BY id FOR UPDATE;
    PERFORM 1 FROM browser_session WHERE id=sid AND user_id=uid FOR UPDATE;
    PERFORM 1 FROM organization WHERE id=org FOR UPDATE;
    PERFORM 1 FROM membership WHERE org_id=org AND user_id IN (uid,sender) ORDER BY user_id FOR UPDATE;
    IF NOT recruitment_access(uid,sid,tenant) THEN RETURN NULL; END IF;
    IF op='discoverability' THEN
        SELECT * INTO consent FROM recruitment_consent WHERE user_id=uid FOR UPDATE;
        flag:=(input->>'granted')::boolean;
        IF apply_change AND flag IS DISTINCT FROM coalesce(consent.granted,false) THEN
            INSERT INTO recruitment_consent(user_id,granted,revoked_at)
            VALUES(uid,flag,CASE WHEN NOT flag THEN now() END)
            ON CONFLICT(user_id) DO UPDATE SET version=recruitment_consent.version+1,
                granted=excluded.granted,revoked_at=excluded.revoked_at RETURNING * INTO consent;
            PERFORM identity_event('recruitment_consent.changed.v1',consent.id,consent.version,trace,5);
        END IF;
        RETURN jsonb_build_object('id',coalesce(consent.id,md5('consent'||uid::text)::uuid),
            'version',coalesce(consent.version,0),'status',coalesce(consent.granted,false)::text);
    END IF;
    IF who IS NOT NULL AND NOT EXISTS(SELECT FROM recruitment_visible WHERE user_id=who) THEN RETURN NULL; END IF;
    IF op='send' THEN
        SELECT * INTO intro FROM interest WHERE org_id=org AND recipient_id=who;
        IF FOUND THEN
            IF NOT EXISTS(SELECT FROM recruitment_current WHERE id=intro.id) THEN RETURN '{"error":409}'; END IF;
            IF apply_change THEN RETURN '{"error":409}'; END IF;
            RETURN (SELECT recruitment_intro(i,true) FROM recruitment_current i WHERE id=intro.id);
        END IF;
        IF NOT apply_change THEN RETURN (SELECT recruitment_card(p)||jsonb_build_object('_binding',c.version) FROM developer_profile p JOIN recruitment_consent c USING(user_id) WHERE p.user_id=who); END IF;
        INSERT INTO interest(org_id,sender_id,recipient_id,title,message,status,sender_role,consent_version)
        SELECT org,uid,who,title_value,msg,'sent',s.seat,v.version FROM recruitment_staff s,recruitment_visible v
        WHERE s.user_id=uid AND s.org_id=org AND v.user_id=who RETURNING * INTO STRICT intro;
    ELSIF op IN ('respond','advance') THEN
        SELECT recruitment_intro(i,tenant IS NOT NULL) INTO result FROM recruitment_current i WHERE id=rid;
        IF result IS NULL OR NOT apply_change THEN RETURN result; END IF;
        IF op='respond' THEN
            UPDATE interest SET version=version+1,status=input->>'decision',responded_at=now(),
                stage=CASE WHEN input->>'decision'='accepted' THEN 'Accepted' END
                WHERE id=rid AND status='sent' RETURNING * INTO intro;
        ELSIF action_name='withdraw' THEN
            UPDATE interest SET version=version+1,status='withdrawn' WHERE id=rid AND status='sent' RETURNING * INTO intro;
        ELSE
            UPDATE interest SET version=version+1,stage=input->>'stage'
                WHERE id=rid AND status='accepted' AND stage<>'Closed' AND stage<>input->>'stage' RETURNING * INTO intro;
        END IF;
        IF NOT FOUND THEN RETURN '{"error":409}'; END IF;
    ELSIF op='shortlist' THEN
        kind:=CASE WHEN action_name IN ('compare','exclude') THEN 'comparison'
                   WHEN action_name IN ('save','remove') THEN 'saved' ELSE 'custom' END;
        IF action_name='create' THEN
            IF NOT apply_change THEN RETURN jsonb_build_object('version',
                (SELECT coalesce(sum(version),0) FROM collection WHERE org_id=org)); END IF;
            INSERT INTO collection(org_id,title,description,archived)
                VALUES(org,title_value,input->>'description',false) RETURNING id,version INTO target_id,revision;
        ELSE
            SELECT item INTO result FROM recruitment_lists(org,uid)
                WHERE part=0 AND item->>'kind'=kind AND (kind<>'custom' OR ref=list_id);
            IF result IS NULL OR NOT apply_change THEN RETURN result; END IF;
            IF (result->>'archived')::boolean THEN RETURN '{"error":409}'; END IF;
            target_id:=(result->>'id')::uuid;
            IF who IS NOT NULL THEN
                INSERT INTO candidate(org_id,user_id,saved,compared) VALUES(org,who,false,false)
                    ON CONFLICT(org_id,user_id) DO NOTHING;
                SELECT * INTO STRICT entry FROM candidate WHERE org_id=org AND user_id=who;
            END IF;
            IF kind='custom' THEN
                IF action_name='addMember' THEN
                    INSERT INTO collection_member(collection_id,org_id,user_id) VALUES(list_id,org,who);
                ELSIF action_name='removeMember' THEN
                    DELETE FROM collection_member WHERE collection_id=list_id AND org_id=org AND user_id=who;
                    IF NOT FOUND THEN RETURN '{"error":409}'; END IF;
                END IF;
                UPDATE collection SET version=version+1,archived=action_name='archive',
                    title=coalesce(title_value,title),description=coalesce(input->>'description',description)
                    WHERE id=list_id AND org_id=org RETURNING version INTO revision;
            ELSE
                selected:=action_name IN ('save','compare');
                IF selected=(CASE WHEN kind='saved' THEN entry.saved ELSE entry.compared END) THEN
                    RETURN '{"error":409}';
                END IF;
                IF action_name='compare' AND (SELECT count(*) FROM candidate WHERE org_id=org AND compared)>=4 THEN
                    SELECT c.id INTO victim FROM candidate c WHERE c.org_id=org AND c.compared
                        AND NOT EXISTS(SELECT FROM recruitment_visible v WHERE v.user_id=c.user_id)
                        ORDER BY c.created_at,c.id LIMIT 1;
                    IF victim IS NULL THEN RETURN '{"error":409}'; END IF;
                    UPDATE candidate SET compared=false,version=version+1 WHERE id=victim;
                END IF;
                UPDATE candidate SET version=version+1,saved=CASE WHEN kind='saved' THEN selected ELSE saved END,
                    compared=CASE WHEN kind='comparison' THEN selected ELSE compared END WHERE id=entry.id;
                -- B01 appends exactly one successful primary audit record after this effect.
                revision:=(result->>'version')::bigint+1;
            END IF;
        END IF;
        RETURN jsonb_strip_nulls(jsonb_build_object('id',target_id,'status',action_name,'version',revision,'displaced',victim,'relationship',entry.id));
    ELSE RETURN NULL;
    END IF;
    PERFORM identity_event('interest.changed.v1',intro.id,intro.version,trace,5);
    RETURN (SELECT recruitment_intro(i,tenant IS NOT NULL) FROM recruitment_current i WHERE id=intro.id);
EXCEPTION WHEN unique_violation THEN RETURN '{"error":409}';
END $$;

DO $$
DECLARE fn record;
BEGIN
    FOR fn IN SELECT oid::regprocedure signature,proname FROM pg_proc
        WHERE pronamespace='mergebase'::regnamespace AND proname LIKE 'recruitment\_%' LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn.signature);
        IF fn.proname IN ('recruitment_page','recruitment_command','recruitment_owner') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn.signature,current_database()||'_app');
        END IF;
    END LOOP;
END $$;
