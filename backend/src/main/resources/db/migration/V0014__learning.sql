SET LOCAL lock_timeout='3s';
CREATE TABLE content (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    parent_id uuid REFERENCES content,
    kind text NOT NULL CHECK(kind IN ('path','module','lesson','assessment','practice')),
    slug text NOT NULL CHECK(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug)<=120),
    edition integer NOT NULL CHECK(edition>0),
    body jsonb NOT NULL CHECK(jsonb_typeof(body)='object' AND body ?& ARRAY['title','body']
        AND jsonb_typeof(body->'title')='string' AND jsonb_typeof(body->'body')='string'
        AND length(btrim(body->>'title')) BETWEEN 1 AND 200 AND length(btrim(body->>'body')) BETWEEN 1 AND 2000
        AND length(body->>'body')<=2000 AND length(body->>'title')<=200),
    publication text NOT NULL DEFAULT 'draft' CHECK(publication IN ('draft','published','retired')),
    repo_id uuid REFERENCES repository,
    issue_id uuid REFERENCES issue,
    CHECK((parent_id IS NULL)=(kind IN ('path','practice'))),
    CHECK(repo_id IS NULL OR kind='practice'),
    CHECK(issue_id IS NULL OR repo_id IS NOT NULL),
    UNIQUE(slug,edition)
);
CREATE INDEX content_parent ON content(parent_id);
CREATE UNIQUE INDEX current_slug ON content(slug) WHERE publication='published';
CREATE UNIQUE INDEX module_check ON content(parent_id) WHERE kind='assessment';
CREATE TABLE progress (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    user_id uuid NOT NULL REFERENCES account,
    content_id uuid NOT NULL REFERENCES content,
    status text NOT NULL CHECK(status IN ('idle','enrolled','started','reported','draft','failed','passed',
        'submitted','matched','complete','in-progress')),
    saved boolean NOT NULL DEFAULT false,
    percent integer NOT NULL DEFAULT 0 CHECK(percent BETWEEN 0 AND 100),
    UNIQUE(user_id,content_id)
);
CREATE TABLE assessment_attempt (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    user_id uuid NOT NULL REFERENCES account,
    content_id uuid NOT NULL REFERENCES content,
    answers jsonb NOT NULL DEFAULT '{}' CHECK(jsonb_typeof(answers)='object'),
    grade integer CHECK(grade BETWEEN 0 AND 100),
    submitted_at timestamptz,
    CHECK((grade IS NULL)=(submitted_at IS NULL)),
    FOREIGN KEY(user_id,content_id) REFERENCES progress(user_id,content_id)
);
CREATE UNIQUE INDEX live_assessment ON assessment_attempt(user_id,content_id) WHERE grade IS NULL;
CREATE INDEX graded_history ON assessment_attempt(user_id,content_id,created_at DESC,id DESC);
CREATE TABLE practice_attempt (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    user_id uuid NOT NULL REFERENCES account,
    content_id uuid NOT NULL REFERENCES content,
    response jsonb NOT NULL CHECK(jsonb_typeof(response)='object'),
    diagnostic text NOT NULL CHECK(diagnostic IN ('unassessed','retry','matched')),
    FOREIGN KEY(user_id,content_id) REFERENCES progress(user_id,content_id)
);
CREATE INDEX practice_history ON practice_attempt(user_id,content_id,created_at DESC,id DESC);
CREATE TABLE achievement (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    user_id uuid NOT NULL REFERENCES account,
    content_id uuid NOT NULL REFERENCES content,
    badge text NOT NULL CHECK(badge IN ('lesson','module','assessment','path','practice','three-practice')),
    edition integer NOT NULL CHECK(edition>0),
    UNIQUE(user_id,badge,edition),
    FOREIGN KEY(user_id,content_id) REFERENCES progress(user_id,content_id)
);
REVOKE ALL ON content,progress,assessment_attempt,practice_attempt,achievement FROM PUBLIC;
ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('audit.recorded.v1','account.changed.v1','session.revoked.v1',
        'organization.changed.v1','membership.changed.v1','installation.changed.v1','repository.changed.v1','issue.synced.v1','learning.progress.v1'));

CREATE OR REPLACE FUNCTION verify_audit_reference() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.event_type='audit.recorded.v1' THEN
        IF EXISTS (SELECT FROM mergebase.audit_event a
            WHERE a.id=NEW.aggregate_key::uuid AND a.version=NEW.aggregate_version
            AND a.correlation=(NEW.envelope->>'correlationId')::uuid AND a.created_at=NEW.created_at)
        THEN RETURN NEW; END IF;
    ELSIF current_user=current_database()||'_owner' THEN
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


-- Draft entries are provisioned by the database owner. A complete tree is published together.
CREATE FUNCTION education_catalog_guard() RETURNS trigger LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE parent content; q jsonb; k jsonb; ev uuid:=gen_random_uuid();
BEGIN
    IF TG_OP='DELETE' OR (TG_OP='INSERT' AND NEW.publication<>'draft') THEN
        RAISE EXCEPTION 'Invalid content operation' USING ERRCODE='23514';
    END IF;
    IF TG_OP='UPDATE' THEN
        IF (NEW.id,NEW.created_at,NEW.parent_id,NEW.kind,NEW.slug,NEW.edition,NEW.repo_id,NEW.issue_id)
            IS DISTINCT FROM (OLD.id,OLD.created_at,OLD.parent_id,OLD.kind,OLD.slug,OLD.edition,OLD.repo_id,OLD.issue_id)
            OR OLD.publication='retired' OR (OLD.publication='published' AND
                (NEW.publication<>'retired' OR NEW.body<>OLD.body)) OR
                (OLD.publication='draft' AND NEW.publication='retired') THEN
            RAISE EXCEPTION 'Immutable edition' USING ERRCODE='23514';
        END IF;
        NEW.version:=OLD.version+1;
    END IF;
    IF NEW.parent_id IS NOT NULL THEN
        SELECT * INTO STRICT parent FROM content WHERE id=NEW.parent_id FOR UPDATE;
        IF parent.edition<>NEW.edition OR parent.kind<>(CASE WHEN NEW.kind='module' THEN 'path' ELSE 'module' END)
            OR (TG_OP='INSERT' AND parent.publication<>'draft') THEN RAISE EXCEPTION 'Invalid parent' USING ERRCODE='23514'; END IF;
    END IF;
    IF NEW.issue_id IS NOT NULL AND NOT EXISTS(SELECT FROM issue WHERE id=NEW.issue_id AND repo_id=NEW.repo_id)
        THEN RAISE EXCEPTION 'Invalid issue relationship' USING ERRCODE='23514'; END IF;
    IF NEW.body->>'title' !~ '[^[:space:]]' OR NEW.body->>'body' !~ '[^[:space:]]'
        THEN RAISE EXCEPTION 'Blank content'; END IF;
    IF NEW.body-(CASE NEW.kind WHEN 'assessment' THEN ARRAY['title','body','questions','key']
            WHEN 'practice' THEN ARRAY['title','body','difficulty','correct'] ELSE ARRAY['title','body'] END)<>'{}'
        THEN RAISE EXCEPTION 'Unsupported content metadata'; END IF;
    IF NEW.kind='practice' AND (coalesce(NEW.body->>'difficulty','') NOT IN ('Beginner','Intermediate','Advanced','Expert')
        OR coalesce(NEW.body->>'correct','') NOT IN ('a','b')) THEN RAISE EXCEPTION 'Invalid diagnostic'; END IF;
    IF NEW.kind='assessment' THEN
        -- A compact correct answer must fit the 64 KiB request including its envelope.
        IF octet_length((NEW.body->'key')::text)>65536-256
            OR (SELECT count(*) FROM jsonb_object_keys(NEW.body->'key'))<>5
            OR jsonb_array_length(NEW.body->'questions') IS DISTINCT FROM 5 OR jsonb_typeof(NEW.body->'key') IS DISTINCT FROM 'object'
            OR (SELECT count(DISTINCT value->>'id') FROM jsonb_array_elements(NEW.body->'questions'))<>5
            THEN RAISE EXCEPTION 'Invalid assessment'; END IF;
        FOR q IN SELECT value FROM jsonb_array_elements(NEW.body->'questions') LOOP
            k:=NEW.body->'key'->(q->>'id');
            IF NOT q ?& ARRAY['id','prompt','choices'] OR q-ARRAY['id','prompt','choices']<>'{}'
                OR jsonb_typeof(q->'id') IS DISTINCT FROM 'string' OR q->>'id' !~ '[^[:space:]]' OR length(q->>'id') NOT BETWEEN 1 AND 120
                OR jsonb_typeof(q->'prompt') IS DISTINCT FROM 'string' OR q->>'prompt' !~ '[^[:space:]]' OR length(q->>'prompt') NOT BETWEEN 1 AND 2000
                OR jsonb_typeof(k) IS DISTINCT FROM 'array' OR jsonb_array_length(k) NOT BETWEEN 1 AND 10
                OR jsonb_typeof(q->'choices') IS DISTINCT FROM 'array' OR jsonb_array_length(q->'choices') NOT BETWEEN 2 AND 10
                OR NOT (q->'choices' @> k) OR EXISTS(SELECT FROM jsonb_array_elements(q->'choices') WHERE
                    jsonb_typeof(value)<>'string' OR value#>>'{}' !~ '[^[:space:]]' OR length(value#>>'{}') NOT BETWEEN 1 AND 2000)
                OR (SELECT count(DISTINCT value) FROM jsonb_array_elements(q->'choices'))<>jsonb_array_length(q->'choices')
                OR (SELECT count(DISTINCT value) FROM jsonb_array_elements(k))<>jsonb_array_length(k)
                THEN RAISE EXCEPTION 'Invalid question'; END IF;
        END LOOP;
    END IF;
    INSERT INTO audit_event(id,actor_kind,action,resource_key,correlation,outcome,metadata)
        VALUES(ev,'SYSTEM','learning.content','content:'||NEW.id,ev,'SUCCESS','{"source":"INTERNAL"}');
    PERFORM identity_event('audit.recorded.v1',ev,1,ev,5);
    RETURN NEW;
END $$;
CREATE TRIGGER content_guard BEFORE INSERT OR UPDATE OR DELETE ON content FOR EACH ROW EXECUTE FUNCTION education_catalog_guard();

CREATE FUNCTION education_tree() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.publication='published' AND (
        (NEW.parent_id IS NOT NULL AND NOT EXISTS(SELECT FROM content WHERE id=NEW.parent_id AND publication='published'))
        OR EXISTS(SELECT FROM content WHERE parent_id=NEW.id AND publication<>'published')
        OR (NEW.kind='path' AND (SELECT count(*) FROM content WHERE parent_id=NEW.id)<>3)
        OR (NEW.kind='module' AND ((SELECT count(*) FROM content WHERE parent_id=NEW.id AND kind='lesson')<>2
            OR (SELECT count(*) FROM content WHERE parent_id=NEW.id AND kind='assessment')<>1)))
        OR NEW.publication='retired' AND EXISTS(SELECT FROM content WHERE publication='published'
            AND (parent_id=NEW.id OR id=NEW.parent_id)) THEN RAISE EXCEPTION 'Incomplete learning tree'; END IF;
    RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER complete_tree AFTER UPDATE ON content DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION education_tree();

CREATE FUNCTION education_visible(c content) RETURNS boolean LANGUAGE sql STABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT c.publication='published' AND (c.repo_id IS NULL OR EXISTS(
        SELECT FROM github_public() r WHERE r.id=c.repo_id AND (c.issue_id IS NULL OR EXISTS(
            SELECT FROM issue i WHERE i.id=c.issue_id AND i.repo_id=r.id AND i.status='open'))))
$$;
CREATE FUNCTION education_subject(proof text,uid uuid,sid uuid) RETURNS void LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(proof);
    PERFORM FROM account a JOIN browser_session s ON s.user_id=a.id JOIN user_role r
        ON r.user_id=a.id AND r.role_name=s.active_role WHERE a.id=uid AND s.id=sid AND a.status='active'
        AND r.role_name='Learner' AND r.revoked_at IS NULL AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp()
        FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Learner required' USING ERRCODE='42501'; END IF;
END $$;

CREATE FUNCTION education_target(proof text,uid uuid,sid uuid,ref uuid,ed integer,act text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE c content;
BEGIN
    PERFORM education_subject(proof,uid,sid);
    SELECT * INTO c FROM content WHERE id=ref AND edition=ed FOR SHARE;
    IF NOT FOUND THEN RETURN NULL; END IF;
    IF c.kind='module' AND act IN ('quiz','draft','grade') THEN
        SELECT x.* INTO c FROM content x WHERE x.parent_id=ref AND x.kind='assessment' FOR SHARE;
        IF NOT FOUND THEN RETURN NULL; END IF;
    END IF;
    IF c.repo_id IS NOT NULL THEN
        PERFORM FROM repository r JOIN installation i ON r.installation_id=i.id
            JOIN repository_grant g ON g.repo_id=r.id AND g.user_id=i.user_id
            JOIN organization o ON o.id=i.org_id JOIN membership m ON m.org_id=o.id AND m.user_id=i.user_id
            JOIN account a ON a.id=m.user_id JOIN user_role u ON u.user_id=a.id AND u.role_name='Company'
            WHERE r.id=c.repo_id FOR SHARE;
        IF c.issue_id IS NOT NULL THEN PERFORM FROM issue WHERE id=c.issue_id FOR SHARE; END IF;
    END IF;
    IF NOT education_visible(c) THEN RETURN NULL; END IF;
    RETURN c.id;
END $$;

CREATE FUNCTION education_snapshot(proof text,uid uuid,sid uuid) RETURNS text LANGUAGE plpgsql
SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE rev text;
BEGIN
    IF uid IS NOT NULL THEN PERFORM education_subject(proof,uid,sid); END IF;
    SELECT string_agg(c.id||':'||c.version||':'||coalesce(p.version,0),',' ORDER BY c.id) INTO rev
        FROM content c LEFT JOIN progress p ON p.content_id=c.id AND p.user_id=uid WHERE education_visible(c);
    RETURN encode(sha256(convert_to(coalesce(uid::text,'public')||':'||coalesce(rev,''),'UTF8')),'hex');
END $$;

CREATE FUNCTION education_page(proof text,uid uuid,sid uuid,target uuid,words text,kinds text,editions text,
    newest boolean,amount integer,skip integer) RETURNS SETOF jsonb LANGUAGE plpgsql
SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE c content; p progress; result jsonb; last_check assessment_attempt; diagnosis text;
BEGIN
    IF uid IS NOT NULL THEN PERFORM education_subject(proof,uid,sid); END IF;
    IF amount IS NULL OR amount NOT BETWEEN 1 AND 101 OR skip IS NULL OR skip<0 THEN RAISE EXCEPTION 'Invalid page'; END IF;
    FOR c IN SELECT x.* FROM content x WHERE education_visible(x) AND (target IS NULL OR x.id=target)
        AND (uid IS NULL OR EXISTS(SELECT FROM progress WHERE user_id=uid AND content_id=x.id))
        AND (kinds IS NULL OR x.kind=ANY(string_to_array(kinds,',')))
        AND (editions IS NULL OR x.edition::text=ANY(string_to_array(editions,',')))
        AND NOT EXISTS(SELECT FROM unnest(string_to_array(lower(words),' ')) word
            WHERE strpos(lower(x.slug||' '||(x.body->>'title')),word)=0)
        ORDER BY CASE WHEN newest THEN x.created_at END DESC,CASE WHEN newest THEN x.id END DESC,x.created_at,x.id
        LIMIT amount OFFSET skip LOOP
        IF uid IS NULL THEN
            RETURN NEXT jsonb_strip_nulls(jsonb_build_object('id',c.id,'slug',c.slug,'kind',c.kind,'edition',c.edition,
                'parentId',c.parent_id,'title',c.body->>'title','body',c.body->>'body',
                'questions',CASE WHEN c.kind='assessment' THEN c.body->'questions' END));
        ELSE
            SELECT * INTO STRICT p FROM progress WHERE user_id=uid AND content_id=c.id;
            result:=jsonb_build_object('contentId',c.id,'edition',c.edition,'version',p.version,
                'state',p.status||CASE WHEN c.kind IN ('path','module') THEN ':'||p.percent ELSE '' END
                    ||CASE WHEN p.saved THEN ':saved' ELSE '' END,
                'achievements',coalesce((SELECT jsonb_agg(badge ORDER BY badge) FROM achievement
                    WHERE user_id=uid AND content_id=c.id),'[]'));
            IF c.kind='assessment' THEN
                SELECT * INTO last_check FROM assessment_attempt WHERE user_id=uid AND content_id=c.id
                    ORDER BY created_at DESC,id DESC LIMIT 1;
                IF FOUND THEN result:=result||jsonb_build_object('answers',last_check.answers,'grade',last_check.grade); END IF;
            ELSIF c.kind='practice' THEN
                SELECT diagnostic INTO diagnosis FROM practice_attempt WHERE user_id=uid AND content_id=c.id
                    ORDER BY created_at DESC,id DESC LIMIT 1;
                IF FOUND THEN result:=result||jsonb_build_object('diagnostic',diagnosis); END IF;
            END IF;
            RETURN NEXT jsonb_strip_nulls(result);
        END IF;
    END LOOP;
END $$;

CREATE FUNCTION education_badge(uid uuid,c content,label text) RETURNS void LANGUAGE sql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    INSERT INTO achievement(user_id,content_id,edition,badge) VALUES(uid,c.id,c.edition,label)
    ON CONFLICT(user_id,badge,edition) DO NOTHING
$$;

CREATE FUNCTION education_rollup(uid uuid,mid uuid,trace uuid) RETURNS void LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE node content; steps integer; total integer; updated progress;
BEGIN
    FOR node IN SELECT * FROM content WHERE id=mid OR id=(SELECT parent_id FROM content WHERE id=mid)
        ORDER BY kind LOOP
        total:=CASE WHEN node.kind='module' THEN 3 ELSE 9 END;
        SELECT count(*) INTO steps FROM content x JOIN progress p ON p.content_id=x.id AND p.user_id=uid
            WHERE (x.parent_id=node.id OR x.parent_id IN (SELECT id FROM content WHERE parent_id=node.id AND kind='module'))
            AND x.kind IN ('lesson','assessment') AND p.status IN ('reported','passed');
        INSERT INTO progress AS old(user_id,content_id,status,percent)
            VALUES(uid,node.id,CASE WHEN steps=total THEN 'complete' ELSE 'in-progress' END,100*steps/total)
        ON CONFLICT(user_id,content_id) DO UPDATE SET version=old.version+1,status=excluded.status,percent=excluded.percent
            WHERE old.percent<>excluded.percent RETURNING * INTO updated;
        IF FOUND THEN
            PERFORM identity_event('learning.progress.v1',updated.id,updated.version,trace,5);
            IF steps=total THEN PERFORM education_badge(uid,node,node.kind); END IF;
        END IF;
    END LOOP;
END $$;

CREATE FUNCTION education_mutate(proof text,uid uuid,sid uuid,ref uuid,ed integer,act text,data jsonb,trace uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE c content; prior progress; updated progress; state text; saved_flag boolean; path_id uuid;
    question jsonb; selected jsonb; expected jsonb; points integer:=0; grade_value integer; outcome text;
BEGIN
    IF education_target(proof,uid,sid,ref,ed,act) IS DISTINCT FROM ref THEN RETURN 404; END IF;
    SELECT * INTO STRICT c FROM content WHERE id=ref;
    SELECT * INTO prior FROM progress WHERE content_id=ref AND user_id=uid FOR UPDATE;
    state:=coalesce(prior.status,'idle');
    saved_flag:=coalesce(prior.saved,false);
    IF c.kind IN ('lesson','assessment') AND act<>'save' THEN
        SELECT parent_id INTO path_id FROM content WHERE id=c.parent_id;
        IF NOT EXISTS(SELECT FROM progress WHERE user_id=uid AND content_id=path_id AND status<>'idle') THEN RETURN 409; END IF;
    END IF;
    IF act='save' AND c.kind IN ('path','module','lesson') THEN saved_flag:=NOT saved_flag;
    ELSIF act='enroll' AND c.kind='path' THEN
        IF state<>'idle' THEN RETURN 200; END IF;
        state:='enrolled';
    ELSIF act IN ('begin','complete') AND c.kind='lesson' THEN
        IF state='reported' OR (act='begin' AND state='started') THEN RETURN 200; END IF;
        state:=CASE WHEN act='complete' THEN 'reported' ELSE 'started' END;
    ELSIF act='start' AND c.kind='practice' THEN
        IF state<>'idle' THEN RETURN 200; END IF;
        state:='started';
    ELSIF act='submit' AND c.kind='practice' THEN
        IF state='idle' THEN RETURN 409; END IF;
        IF coalesce(data->>'choice','?') NOT IN ('','a','b') OR length(btrim(data->>'notes')) NOT BETWEEN 1 AND 2000
            OR NOT data ?& ARRAY['notes','choice','checked','sample'] THEN RETURN 400; END IF;
        outcome:=CASE WHEN data->>'choice'='' THEN 'unassessed'
            WHEN data->>'choice'=c.body->>'correct' THEN 'matched' ELSE 'retry' END;
        INSERT INTO practice_attempt(user_id,content_id,response,diagnostic) VALUES(uid,ref,data,outcome);
        state:=CASE WHEN state='matched' OR outcome='matched' THEN 'matched' ELSE 'submitted' END;
    ELSIF act='quiz' AND c.kind='assessment' THEN
        IF EXISTS(SELECT FROM assessment_attempt WHERE user_id=uid AND content_id=ref AND grade IS NULL) THEN RETURN 200; END IF;
        IF state<>'passed' THEN state:='draft'; END IF;
    ELSIF act IN ('draft','grade') AND c.kind='assessment' THEN
        IF jsonb_typeof(data)<>'object' OR EXISTS(SELECT FROM jsonb_object_keys(data) x
            WHERE NOT EXISTS(SELECT FROM jsonb_array_elements(c.body->'questions') q WHERE q->>'id'=x)) THEN RETURN 400; END IF;
        FOR question IN SELECT value FROM jsonb_array_elements(c.body->'questions') LOOP
            selected:=coalesce(data->(question->>'id'),'[]');
            expected:=c.body->'key'->(question->>'id');
            IF jsonb_typeof(selected)<>'array' OR NOT (question->'choices' @> selected)
                OR (SELECT count(DISTINCT value) FROM jsonb_array_elements(selected))<>jsonb_array_length(selected)
                OR (jsonb_array_length(expected)=1 AND jsonb_array_length(selected)>1) THEN RETURN 400; END IF;
            IF selected @> expected AND expected @> selected THEN points:=points+1; END IF;
        END LOOP;
        IF act='grade' THEN
            grade_value:=points*20;
            IF state<>'passed' THEN state:=CASE WHEN points*100>=80*5 THEN 'passed' ELSE 'failed' END; END IF;
        END IF;
        UPDATE assessment_attempt SET answers=data,grade=grade_value,version=version+1,
            submitted_at=CASE WHEN act='grade' THEN clock_timestamp() END
            WHERE user_id=uid AND content_id=ref AND grade IS NULL;
        IF NOT FOUND THEN RETURN 409; END IF;
    ELSE RETURN 422;
    END IF;
    INSERT INTO progress AS old(user_id,content_id,status,saved) VALUES(uid,ref,state,saved_flag)
        ON CONFLICT(user_id,content_id) DO UPDATE SET status=excluded.status,saved=excluded.saved,
            version=old.version+1 RETURNING * INTO updated;
    IF act='quiz' THEN INSERT INTO assessment_attempt(user_id,content_id) VALUES(uid,ref); END IF;
    IF act='complete' OR grade_value>=80 THEN
        PERFORM education_badge(uid,c,CASE WHEN act='complete' THEN 'lesson' ELSE 'assessment' END);
        PERFORM education_rollup(uid,c.parent_id,trace);
    END IF;
    IF outcome='matched' THEN
        PERFORM education_badge(uid,c,'practice');
        IF (SELECT count(*) FROM progress p JOIN content x ON x.id=p.content_id
            WHERE p.user_id=uid AND p.status='matched' AND x.edition=ed)>=3 THEN
            PERFORM education_badge(uid,c,'three-practice');
        END IF;
    END IF;
    PERFORM identity_event('learning.progress.v1',updated.id,updated.version,trace,5);
    PERFORM education_subject(proof,uid,sid);
    RETURN 200;
END $$;
DO $$
DECLARE fn regprocedure;
BEGIN
    FOR fn IN SELECT oid::regprocedure FROM pg_proc WHERE pronamespace='mergebase'::regnamespace
        AND proname IN ('education_target','education_snapshot','education_page','education_mutate') LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn);
        EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn,current_database()||'_app');
    END LOOP;
END $$;
