\set ON_ERROR_STOP on
BEGIN;
DO $$
DECLARE owner_id uuid; sponsor uuid; sess uuid; tenant uuid:=gen_random_uuid(); inst uuid; repo uuid;
    ticket uuid; pid uuid:=gen_random_uuid(); spec uuid; g uuid;
BEGIN
    IF current_database()<>'mergebase_test' OR current_user<>'mergebase_test_owner'
       OR (SELECT count(*) FROM flyway_schema_history WHERE success)<>15 THEN
        RAISE EXCEPTION 'Isolated V15 required';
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
END $$;
SET CONSTRAINTS ALL IMMEDIATE;
CREATE TEMP TABLE prior AS SELECT to_jsonb(g) grant_row,to_jsonb(c) consent_row
    FROM repository_grant g JOIN maintainer_consent c ON g.id=c.grant_id;
\ir ../../main/resources/db/migration/V0016__authority_continuity.sql
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM prior,repository_grant g JOIN maintainer_consent c ON g.id=c.grant_id
        WHERE g.authority_period IS NOT NULL AND c.authority_period IS NULL
          AND to_jsonb(g)-'authority_period'-'uncertain'=grant_row AND to_jsonb(c)-'authority_period'=consent_row)
        THEN RAISE EXCEPTION 'Legacy evidence changed'; END IF;
END $$;
ROLLBACK;
