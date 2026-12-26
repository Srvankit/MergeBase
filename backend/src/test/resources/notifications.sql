\set ON_ERROR_STOP on
\getenv proof MB_IDENTITY_PROOF
BEGIN;
SET LOCAL search_path=mergebase,pg_catalog;
SET LOCAL test.notice_secret = :'proof';
DO $$
DECLARE acknowledged outbox; hidden uuid; already uuid; secret text:=current_setting('test.notice_secret'); subject uuid; sid uuid; ref uuid;
    event_id uuid; first_id uuid; page jsonb; snapshot text; trace uuid:=gen_random_uuid();
BEGIN
    IF current_database()<>'mergebase_test' THEN RAISE EXCEPTION 'Test only'; END IF;
    IF EXISTS(SELECT FROM outbox o WHERE NOT EXISTS(SELECT FROM consumer_receipt r
        WHERE r.consumer='notifications.projector.v1' AND r.event_id=o.id) AND o.event_type='account.changed.v1')
        THEN RAISE EXCEPTION 'Historical replay'; END IF;
    INSERT INTO account(handle,status) VALUES('notice-test','active') RETURNING id INTO subject;
    INSERT INTO user_role(user_id,role_name) VALUES(subject,'Learner');
    INSERT INTO browser_session(user_id,token_digest,active_role,expires_at,absolute_end)
        VALUES(subject,repeat('k',43),'Learner',now()+interval '1 hour',now()+interval '2 hours') RETURNING id INTO sid;
    page:=notice_page(secret,subject,sid,NULL,'bulk','','all',true,100,0,false);
    IF page->'preferences' IS DISTINCT FROM notice_defaults() OR EXISTS(SELECT FROM notification_preference WHERE user_id=subject)
        THEN RAISE EXCEPTION 'Default read wrote state'; END IF;
    INSERT INTO content(kind,slug,edition,body) SELECT 'practice','notice-'||n,1,
        '{"title":"Practice","body":"Choose","difficulty":"Beginner","correct":"a"}' FROM generate_series(1,103)n;
    UPDATE content SET publication='published' WHERE slug LIKE 'notice-%';
    BEGIN
        INSERT INTO progress(user_id,content_id,status,percent)
            SELECT subject,id,'matched',100 FROM content WHERE slug='notice-1' RETURNING id INTO ref;
        PERFORM identity_event('learning.progress.v1',ref,1,trace,5);
        SELECT id INTO STRICT event_id FROM outbox WHERE aggregate_key=ref::text;
        BEGIN
            UPDATE content SET publication='retired',version=version+1 WHERE slug='notice-1';
            IF notice_project(secret,event_id)<>'unresolved'
                OR EXISTS(SELECT FROM consumer_receipt r JOIN outbox o ON r.event_id=o.id
                    WHERE o.aggregate_key=ref::text AND r.consumer='notifications.projector.v1')
                THEN RAISE EXCEPTION 'Authority loss acknowledged'; END IF;
            RAISE EXCEPTION USING ERRCODE='P0124';
        EXCEPTION WHEN SQLSTATE 'P0124' THEN NULL;
        END;
        UPDATE user_role SET revoked_at=now() WHERE user_id=subject;
        BEGIN
            PERFORM notice_project(secret,event_id);
            RAISE EXCEPTION 'Revoked projection';
        EXCEPTION WHEN serialization_failure THEN NULL;
        END;
        IF EXISTS(SELECT FROM consumer_receipt WHERE consumer='notifications.projector.v1'
            AND consumer_receipt.event_id IN (SELECT id FROM outbox WHERE aggregate_key=ref::text))
            THEN RAISE EXCEPTION 'False success'; END IF;
        UPDATE user_role SET revoked_at=NULL WHERE user_id=subject;
        INSERT INTO progress(user_id,content_id,status,percent)
            SELECT subject,id,'matched',100 FROM content WHERE slug='notice-2' RETURNING id INTO ref;
        PERFORM identity_event('learning.progress.v1',ref,1,trace,5);
        IF notice_project(secret,(SELECT id FROM outbox WHERE aggregate_key=ref::text))<>'projected'
            THEN RAISE EXCEPTION 'Unrelated progress blocked'; END IF;
        RAISE EXCEPTION USING ERRCODE='P0123';
    EXCEPTION WHEN SQLSTATE 'P0123' THEN NULL;
    END;
    FOR ref IN INSERT INTO progress(user_id,content_id,status,percent)
        SELECT subject,id,'matched',100 FROM content WHERE slug LIKE 'notice-%' RETURNING id LOOP
        PERFORM identity_event('learning.progress.v1',ref,1,trace,5);
        SELECT id INTO STRICT event_id FROM outbox WHERE aggregate_key=ref::text;
        SELECT * INTO STRICT acknowledged FROM claim_event(event_id,30000);
        IF NOT finish_event(acknowledged.id,acknowledged.lease_token,'ACK',1)
            THEN RAISE EXCEPTION 'Cannot acknowledge'; END IF;
        IF notice_project(secret,event_id)<>'projected' OR notice_project(secret,event_id)<>'processed'
            THEN RAISE EXCEPTION 'Projection deduplication'; END IF;
    END LOOP;
    page:=notice_page(secret,subject,sid,NULL,'bulk','','all',true,100,0,false);
    IF (page->>'unread')::int<>103 OR jsonb_array_length(page->'items')<>101 THEN RAISE EXCEPTION 'Pagination'; END IF;
    first_id:=(page->'items'->0->>'id')::uuid;
    BEGIN
        hidden:=(page->'items'->1->>'id')::uuid;
        already:=(page->'items'->2->>'id')::uuid;
        IF NOT notice_write(secret,subject,sid,first_id,'archive','1','{}',trace)
            OR NOT notice_write(secret,subject,sid,already,'read','1','{}',trace)
            THEN RAISE EXCEPTION 'Mixed setup'; END IF;
        UPDATE content SET publication='retired' WHERE id=(
            SELECT p.content_id FROM progress p JOIN notification n ON n.target_key=p.id::text WHERE n.id=hidden);
        page:=notice_page(secret,subject,sid,NULL,'bulk','','all',true,1,0,true);
        IF page->>'unread'<>'100' THEN RAISE EXCEPTION 'Mixed disclosure'; END IF;
        IF NOT notice_write(secret,subject,sid,NULL,'readAll',page->>'revision','{}',trace)
            THEN RAISE EXCEPTION 'Mixed snapshot'; END IF;
        IF EXISTS(SELECT FROM notification WHERE id=hidden AND (version<>1 OR read_at IS NOT NULL))
            OR EXISTS(SELECT FROM notification WHERE id=already AND version<>2)
            OR EXISTS(SELECT FROM notification WHERE id=first_id AND (archived_at IS NULL OR read_at IS NOT NULL))
            OR (SELECT count(*) FROM notification WHERE recipient_id=subject AND read_at IS NOT NULL)<>101
            THEN RAISE EXCEPTION 'Mixed set mutated outside authority'; END IF;
        RAISE EXCEPTION USING ERRCODE='P0125';
    EXCEPTION WHEN SQLSTATE 'P0125' THEN NULL;
    END;
    page:=notice_page(secret,subject,sid,NULL,'bulk','','all',true,100,0,false);
    IF NOT notice_write(secret,subject,sid,first_id,'archive','1','{}',trace) THEN RAISE EXCEPTION 'Archive'; END IF;
    IF notice_write(secret,subject,sid,NULL,'readAll',page->>'revision','{}',trace) THEN RAISE EXCEPTION 'Stale accepted'; END IF;
    snapshot:=notice_page(secret,subject,sid,NULL,'bulk','','all',true,1,0,true)->>'revision';
    BEGIN
        IF NOT notice_write(secret,subject,sid,NULL,'readAll',snapshot,'{}',trace) THEN RAISE EXCEPTION 'Bulk'; END IF;
        RAISE EXCEPTION USING ERRCODE='P0123';
    EXCEPTION WHEN SQLSTATE 'P0123' THEN NULL;
    END;
    IF EXISTS(SELECT FROM notification_preference WHERE user_id=subject) OR
        EXISTS(SELECT FROM notification WHERE recipient_id=subject AND read_at IS NOT NULL) THEN RAISE EXCEPTION 'Rollback'; END IF;
    IF EXISTS(SELECT FROM outbox WHERE aggregate_key=subject::text AND envelope->>'aggregateScope'='recipientInbox')
        THEN RAISE EXCEPTION 'Leaked event'; END IF;
    IF NOT notice_write(secret,subject,sid,NULL,'readAll',snapshot,'{}',trace) THEN RAISE EXCEPTION 'Retry'; END IF;
    IF (SELECT count(*) FROM outbox o JOIN notification n ON n.id::text=o.aggregate_key
        WHERE n.recipient_id=subject AND o.envelope->>'aggregateScope'='notification')<>104
        THEN RAISE EXCEPTION 'Individual event amplification'; END IF;
    snapshot:=notice_page(secret,subject,sid,NULL,'bulk','','all',true,1,0,true)->>'revision';
    IF NOT notice_write(secret,subject,sid,NULL,'readAll',snapshot,'{}',trace) THEN RAISE EXCEPTION 'Empty'; END IF;
    IF (SELECT count(*) FROM notification WHERE recipient_id=subject AND version=2 AND read_at IS NOT NULL)<>102
        OR (SELECT count(*) FROM outbox WHERE aggregate_key=subject::text AND envelope->>'aggregateScope'='recipientInbox')<>1
        OR NOT EXISTS(SELECT FROM notification_preference WHERE user_id=subject AND inbox_revision=1 AND version=1)
        THEN RAISE EXCEPTION 'Bulk count or revision'; END IF;
    IF NOT notice_write(secret,subject,sid,first_id,'restore','2','{}',trace) OR
        NOT notice_write(secret,subject,sid,first_id,'read','3','{}',trace) OR
        NOT notice_write(secret,subject,sid,first_id,'unread','4','{}',trace) THEN RAISE EXCEPTION 'Lifecycle'; END IF;
    IF NOT notice_write(secret,subject,sid,NULL,'preferences','1',notice_defaults()||'{"muted":["Practice"]}',trace)
        THEN RAISE EXCEPTION 'Preference write rejected'; END IF;
    IF NOT EXISTS(SELECT FROM notification_preference WHERE user_id=subject AND inbox_revision=1 AND version=2)
       THEN RAISE EXCEPTION 'Preference independence'; END IF;
    IF EXISTS(SELECT FROM notice_visible(subject,sid)) THEN RAISE EXCEPTION 'Muted disclosure'; END IF;
    INSERT INTO content(kind,slug,edition,body) SELECT kind,'notice-muted',edition,body FROM content WHERE slug='notice-1';
    UPDATE content SET publication='published' WHERE slug='notice-muted';
    INSERT INTO progress(user_id,content_id,status,percent)
        SELECT subject,id,'matched',100 FROM content WHERE slug='notice-muted' RETURNING id INTO ref;
    PERFORM identity_event('learning.progress.v1',ref,1,trace,5);
    IF notice_project(secret,(SELECT id FROM outbox WHERE aggregate_key=ref::text))<>'muted'
        OR EXISTS(SELECT FROM notification WHERE target_key=ref::text) THEN RAISE EXCEPTION 'Muted projection'; END IF;
    page:=notice_page(secret,subject,sid,NULL,'bulk','','all',true,100,0,false);
    IF page->>'revision'<>'' OR page->>'pageRevision'<>'' OR page->>'unread'<>'0'
        OR jsonb_array_length(page->'items')<>0 THEN RAISE EXCEPTION 'Hidden metadata'; END IF;
    IF NOT notice_write(secret,subject,sid,NULL,'preferences','2',notice_defaults(),trace)
        THEN RAISE EXCEPTION 'Unmute'; END IF;
    page:=notice_page(secret,subject,sid,NULL,'bulk','','all',true,100,0,false);
    IF page->>'unread'<>'1' THEN RAISE EXCEPTION 'Unmuted count'; END IF;
    IF NOT notice_write(secret,subject,sid,NULL,'readAll',page->>'revision','{}',trace)
        THEN RAISE EXCEPTION 'Second bulk'; END IF;
    IF (SELECT count(*) FROM notification WHERE recipient_id=subject AND version=2 AND read_at IS NOT NULL)<>102
        OR NOT EXISTS(SELECT FROM notification_preference WHERE user_id=subject AND inbox_revision=2 AND version=3)
        OR (SELECT count(*) FROM outbox WHERE aggregate_key=subject::text AND envelope->>'aggregateScope'='recipientInbox')<>2
        THEN RAISE EXCEPTION 'Existing read rows or revisions changed unexpectedly'; END IF;
    RAISE NOTICE 'D18: 102 updated, one synchronization, rollback and no-op verified';
END $$;
ROLLBACK;
