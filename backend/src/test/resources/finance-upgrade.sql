\set ON_ERROR_STOP on
BEGIN;
DO $$
DECLARE owner_id uuid; sponsor uuid; sess uuid; tenant uuid:=gen_random_uuid(); inst uuid; repo uuid;
    ticket uuid; pid uuid:=gen_random_uuid(); spec uuid; g uuid; f funding; receipt uuid:=gen_random_uuid(); fid uuid:=gen_random_uuid();
BEGIN
    IF current_database()<>'mergebase_test' OR current_user<>'mergebase_test_owner'
       OR (SELECT count(*) FROM flyway_schema_history WHERE success)<>17 THEN
        RAISE EXCEPTION 'Isolated V17 required';
    END IF;
    INSERT INTO account(handle,status) VALUES ('legacy-owner','active') RETURNING id INTO owner_id;
    INSERT INTO account(handle,status) VALUES ('legacy-funder','active') RETURNING id INTO sponsor;
    INSERT INTO user_role(user_id,role_name) VALUES(owner_id,'Company'),(owner_id,'Maintainer'),(sponsor,'Funder');
    INSERT INTO browser_session(user_id,token_digest,active_role,expires_at,absolute_end)
        VALUES(owner_id,repeat('a',43),'Company',now()+interval '1 hour',now()+interval '2 hours') RETURNING id INTO sess;
    INSERT INTO organization(id,slug,label,profile) VALUES(tenant,'legacy-team','Legacy',
        '{"name":"Legacy","industry":"","size":"","region":"","technology":"","goals":"","sponsorship":""}');
    INSERT INTO membership(org_id,user_id,seat,active) VALUES(tenant,owner_id,'owner',true);
    INSERT INTO installation(github_id,owner_subject,org_id,user_id,session_id,state_hash,expires_at,status)
        VALUES(99,88,tenant,owner_id,sess,sha256(uuid_send(sess)),now(),'active') RETURNING id INTO inst;
    INSERT INTO repository(github_id,installation_id,full_name,verification)
        VALUES(100,inst,'legacy/project','verified') RETURNING id INTO repo;
    INSERT INTO repository_grant(repo_id,user_id,capability,version) VALUES(repo,owner_id,'admin',7) RETURNING id INTO g;
    INSERT INTO issue(repo_id,github_id,issue_no,title,status,remote_updated)
        VALUES(repo,101,1,'Legacy task','open',now()) RETURNING id INTO ticket;
    INSERT INTO proposal(id,issue_id,repo_id,sponsor_id,status,reward_minor,duration_days,mode,capacity)
        VALUES(pid,ticket,repo,sponsor,'approved',2500,10,'exclusive',1);
    INSERT INTO specification(proposal_id,edition,title,requirements,policy_version)
        VALUES(pid,1,'Legacy task','{}',1) RETURNING id INTO spec;
    INSERT INTO maintainer_consent(id,spec_id,reviewer_id,decision,summary,findings,grant_id,grant_version,grant_checked_at,installation_id)
        VALUES(gen_random_uuid(),spec,owner_id,'Granted','Reviewed','Historical',g,7,now(),inst);
    INSERT INTO webhook_receipt(id,provider,delivery_id,body_digest,payload_cipher,status,event_name)
        VALUES(receipt,'payment-sim',receipt::text,repeat('b',64),''::bytea,'done','confirmed');
    INSERT INTO funding(id,spec_id,consent_id,provider_ref,evidence,state,reward_minor,fee_minor,hold_reason,held_at)
        SELECT fid,spec,id,'sim-'||fid,receipt,'confirmed',2500,250,'allocation',now()
        FROM maintainer_consent WHERE spec_id=spec RETURNING * INTO f;
    PERFORM finance_post(f,'gross',2750,'clearing','unallocated');
END $$;
SET CONSTRAINTS ALL IMMEDIATE;
CREATE TEMP VIEW financial_state AS SELECT jsonb_build_array(
    (SELECT jsonb_agg(f ORDER BY id) FROM funding f),
    (SELECT jsonb_agg(j ORDER BY id) FROM journal j),
    (SELECT jsonb_agg(p ORDER BY id) FROM posting p),
    (SELECT jsonb_agg(a ORDER BY id) FROM ledger_account a),
    (SELECT jsonb_agg(to_jsonb(w)-'disputed_issue'-'disputed_funding' ORDER BY id) FROM webhook_receipt w)) AS snapshot;
CREATE TEMP TABLE original AS SELECT * FROM financial_state;
\ir ../../main/resources/db/migration/V0018__financial_quarantine.sql
DO $$
BEGIN
    IF (SELECT snapshot FROM original) IS DISTINCT FROM (SELECT snapshot FROM financial_state)
        OR (SELECT count(*) FROM posting)<>2 OR EXISTS(SELECT FROM webhook_receipt WHERE disputed_issue IS NOT NULL)
        THEN RAISE EXCEPTION 'V17 evidence changed'; END IF;
END $$;
-- Rehearse V0019 on this same populated V0018 state before the disposable rollback.
CREATE TEMP VIEW source_state AS SELECT jsonb_build_array(
    (SELECT jsonb_agg(to_jsonb(a)-'library_view'-'library_version' ORDER BY id) FROM account a),
    (SELECT jsonb_agg(r ORDER BY id) FROM repository r),
    (SELECT jsonb_agg(i ORDER BY id) FROM issue i)) AS snapshot;
CREATE TEMP TABLE before_market AS SELECT * FROM source_state;
\ir ../../main/resources/db/migration/V0019__marketplace.sql
DO $$
BEGIN
    IF (SELECT snapshot FROM original) IS DISTINCT FROM (SELECT snapshot FROM financial_state)
        OR (SELECT snapshot FROM before_market) IS DISTINCT FROM (SELECT snapshot FROM source_state)
        OR EXISTS(SELECT FROM account WHERE library_version<>1 OR library_view<>'grid')
        OR EXISTS(SELECT FROM issue_request) OR EXISTS(SELECT FROM library_item)
        THEN RAISE EXCEPTION 'Marketplace upgrade changed prior evidence'; END IF;
END $$;
\ir ../../main/resources/db/migration/V0020__competition.sql
DO $$
BEGIN
    IF (SELECT snapshot FROM original) IS DISTINCT FROM (SELECT snapshot FROM financial_state)
        OR (SELECT snapshot FROM before_market) IS DISTINCT FROM (SELECT snapshot FROM source_state)
        OR EXISTS(SELECT FROM claim) OR EXISTS(SELECT FROM queue_entry)
        OR (SELECT count(*) FROM posting)<>2
        THEN RAISE EXCEPTION 'Competition upgrade changed prior evidence'; END IF;
END $$;
ROLLBACK;
