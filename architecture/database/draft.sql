-- F17 proposal only. Use a disposable database. No production migrations.
-- identity
CREATE TABLE account (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  handle text NOT NULL unique,
  status text NOT NULL check(status in ('pending','active','restricted','closed')),
  onboarding jsonb NOT NULL,
  settings jsonb NOT NULL
);

-- identity
CREATE TABLE external_identity (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id),
  provider text NOT NULL,
  subject text NOT NULL,
  unique(provider,subject),
  unique(user_id,provider)
);

-- identity
CREATE TABLE user_role (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id),
  role_name text NOT NULL,
  revoked_at timestamptz,
  unique(user_id,role_name)
);

-- identity
CREATE TABLE browser_session (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id),
  token_digest text NOT NULL unique,
  active_role text NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);

-- identity
CREATE TABLE oauth_flow (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  state_digest text NOT NULL unique,
  session_id uuid REFERENCES browser_session(id),
  redirect_path text NOT NULL,
  verifier_cipher bytea NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at timestamptz
);

-- organizations
CREATE TABLE organization (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  slug text NOT NULL unique,
  verification text NOT NULL,
  profile jsonb NOT NULL,
  published boolean NOT NULL default false
);

-- organizations
CREATE TABLE membership (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  org_id uuid NOT NULL REFERENCES organization(id),
  user_id uuid NOT NULL REFERENCES account(id),
  seat text NOT NULL check(seat in ('owner','recruiter','viewer')),
  active boolean NOT NULL,
  unique(org_id,user_id)
);

-- repositories
CREATE TABLE installation (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  github_id bigint NOT NULL unique,
  owner_subject bigint NOT NULL,
  status text NOT NULL
);

-- repositories
CREATE TABLE repository (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  github_id bigint NOT NULL unique,
  installation_id uuid REFERENCES installation(id),
  full_name text NOT NULL,
  verification text NOT NULL,
  opted_out boolean NOT NULL default false,
  sync_cursor text,
  etag text
);

-- repositories
CREATE TABLE repository_grant (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  repo_id uuid NOT NULL REFERENCES repository(id),
  user_id uuid NOT NULL REFERENCES account(id),
  capability text NOT NULL,
  checked_at timestamptz,
  revoked_at timestamptz,
  unique(repo_id,user_id,capability)
);

-- repositories
CREATE TABLE issue (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  repo_id uuid NOT NULL REFERENCES repository(id),
  github_id bigint NOT NULL unique,
  issue_no bigint NOT NULL,
  title text NOT NULL,
  status text NOT NULL,
  remote_updated timestamptz NOT NULL,
  unique(repo_id,issue_no)
);

-- marketplace
CREATE TABLE issue_request (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  issue_id uuid NOT NULL REFERENCES issue(id),
  requester_id uuid NOT NULL REFERENCES account(id),
  rationale text NOT NULL,
  impact text NOT NULL,
  suggested_minor bigint NOT NULL,
  unique(issue_id,requester_id)
);

-- marketplace
CREATE TABLE library_item (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id),
  opportunity_key text NOT NULL,
  saved boolean NOT NULL,
  last_seen timestamptz,
  unique(user_id,opportunity_key)
);

-- bounties
CREATE TABLE draft (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  owner_id uuid NOT NULL REFERENCES account(id),
  issue_id uuid NOT NULL REFERENCES issue(id),
  step integer NOT NULL,
  partial_spec jsonb NOT NULL
);

-- bounties
CREATE TABLE proposal (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  issue_id uuid NOT NULL REFERENCES issue(id),
  sponsor_id uuid NOT NULL REFERENCES account(id),
  status text NOT NULL,
  reward_minor bigint NOT NULL check(reward_minor between 2500 and 500000),
  duration_days integer NOT NULL check(duration_days between 3 and 90),
  mode text NOT NULL,
  capacity integer NOT NULL,
  unique(id,issue_id),
  check((mode='exclusive' and capacity=1) or (mode='limited' and capacity between 2 and 5) or (mode='open' and capacity=0))
);

-- bounties
CREATE TABLE specification (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  proposal_id uuid NOT NULL REFERENCES proposal(id),
  edition integer NOT NULL check(edition>0),
  title text NOT NULL check(char_length(btrim(title)) between 10 and 150),
  requirements jsonb NOT NULL,
  policy_version integer NOT NULL,
  unique(proposal_id,edition),
  unique(id,proposal_id)
);

-- bounties
CREATE TABLE maintainer_consent (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  spec_id uuid NOT NULL REFERENCES specification(id),
  reviewer_id uuid NOT NULL REFERENCES account(id),
  decision text NOT NULL,
  decided_at timestamptz NOT NULL
);

-- finance
CREATE TABLE funding (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  spec_id uuid NOT NULL REFERENCES specification(id),
  provider_ref text unique,
  state text NOT NULL check(state in ('pending','failed','unknown','confirmed')),
  reward_minor bigint NOT NULL check(reward_minor between 2500 and 500000),
  fee_minor bigint NOT NULL check(fee_minor=(reward_minor+5)/10),
  currency text NOT NULL check(currency='USD'),
  unique(id,spec_id)
);

-- bounties
CREATE TABLE bounty (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  proposal_id uuid NOT NULL REFERENCES proposal(id) unique,
  issue_id uuid NOT NULL REFERENCES issue(id),
  spec_id uuid NOT NULL REFERENCES specification(id) unique,
  funding_id uuid NOT NULL REFERENCES funding(id) unique,
  status text NOT NULL check(status in ('active','paused','closed')),
  deadline timestamptz NOT NULL,
  foreign key(proposal_id,issue_id) references proposal(id,issue_id),
  foreign key(spec_id,proposal_id) references specification(id,proposal_id),
  foreign key(funding_id,spec_id) references funding(id,spec_id),
  unique(id,spec_id)
);

-- competition
CREATE TABLE queue_entry (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  bounty_id uuid NOT NULL REFERENCES bounty(id),
  hunter_id uuid NOT NULL REFERENCES account(id),
  ticket bigint NOT NULL generated always as identity,
  state text NOT NULL,
  offered_at timestamptz,
  expires_at timestamptz,
  unique(bounty_id,ticket),
  check(state<>'offered' or (offered_at is not null and expires_at is not null and expires_at>offered_at and expires_at<=offered_at+interval '24 hours'))
);

-- competition
CREATE TABLE claim (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  bounty_id uuid NOT NULL REFERENCES bounty(id),
  hunter_id uuid NOT NULL REFERENCES account(id),
  spec_id uuid NOT NULL REFERENCES specification(id),
  state text NOT NULL,
  last_activity timestamptz NOT NULL,
  foreign key(bounty_id,spec_id) references bounty(id,spec_id),
  unique(id,bounty_id)
);

-- contributions
CREATE TABLE submission (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  claim_id uuid NOT NULL REFERENCES claim(id) unique,
  pr_id bigint NOT NULL unique,
  repo_id uuid NOT NULL REFERENCES repository(id),
  pr_number bigint NOT NULL,
  unique(repo_id,pr_number)
);

-- contributions
CREATE TABLE attempt (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  submission_id uuid NOT NULL REFERENCES submission(id),
  revision integer NOT NULL check(revision>0),
  head_sha text NOT NULL,
  submitted_at timestamptz NOT NULL,
  evidence jsonb NOT NULL,
  unique(submission_id,revision)
);

-- contributions
CREATE TABLE technical_review (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  attempt_id uuid NOT NULL REFERENCES attempt(id),
  reviewer_id uuid NOT NULL REFERENCES account(id),
  decision text NOT NULL,
  reason text NOT NULL
);

-- contributions
CREATE TABLE winner_decision (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  bounty_id uuid NOT NULL REFERENCES bounty(id) unique,
  claim_id uuid NOT NULL REFERENCES claim(id) unique,
  review_id uuid NOT NULL REFERENCES technical_review(id) unique,
  authority text NOT NULL,
  foreign key(claim_id,bounty_id) references claim(id,bounty_id)
);

-- admin
CREATE TABLE operator (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  subject text NOT NULL unique,
  grants jsonb NOT NULL,
  disabled boolean NOT NULL
);

-- admin
CREATE TABLE operator_session (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  operator_id uuid NOT NULL REFERENCES operator(id),
  digest text NOT NULL unique,
  mfa_at timestamptz,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);

-- finance
CREATE TABLE settlement (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  winner_id uuid NOT NULL REFERENCES winner_decision(id) unique,
  approver_id uuid NOT NULL REFERENCES operator(id),
  state text NOT NULL,
  authorized_minor bigint NOT NULL check(authorized_minor>0)
);

-- finance
CREATE TABLE payout (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  settlement_id uuid NOT NULL REFERENCES settlement(id) unique,
  execution_key uuid NOT NULL unique,
  provider_ref text unique,
  state text NOT NULL
);

-- finance
CREATE TABLE refund (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  funding_id uuid NOT NULL REFERENCES funding(id),
  amount_minor bigint NOT NULL check(amount_minor>0),
  state text NOT NULL,
  provider_ref text unique
);

-- finance
CREATE TABLE dispute (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  funding_id uuid NOT NULL REFERENCES funding(id),
  opened_by uuid NOT NULL REFERENCES account(id),
  state text NOT NULL,
  reason text NOT NULL,
  evidence jsonb NOT NULL
);

-- finance
CREATE TABLE ledger_account (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  code text NOT NULL unique,
  currency text NOT NULL check(currency='USD')
);

-- finance
CREATE TABLE journal (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  operation_key text NOT NULL unique,
  reversal_of uuid REFERENCES journal(id) unique,
  reconciliation_ref text NOT NULL,
  currency text NOT NULL check(currency='USD')
);

-- finance
CREATE TABLE posting (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  journal_id uuid NOT NULL REFERENCES journal(id),
  ledger_id uuid NOT NULL REFERENCES ledger_account(id),
  signed_minor bigint NOT NULL check(signed_minor<>0),
  line_no integer NOT NULL,
  unique(journal_id,line_no)
);

-- reputation
CREATE TABLE developer_profile (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id) unique,
  slug text NOT NULL unique,
  public_fields jsonb NOT NULL,
  published boolean NOT NULL default false,
  passport_visible boolean NOT NULL default false
);

-- reputation
CREATE TABLE evidence (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id),
  dimension text NOT NULL,
  source_key text NOT NULL,
  policy_version text NOT NULL,
  proof jsonb NOT NULL,
  invalidated_at timestamptz,
  unique(user_id,dimension,source_key,policy_version)
);

-- learning
CREATE TABLE content (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  parent_id uuid REFERENCES content(id),
  kind text NOT NULL,
  slug text NOT NULL,
  edition integer NOT NULL,
  body jsonb NOT NULL,
  unique(slug,edition)
);

-- learning
CREATE TABLE progress (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id),
  content_id uuid NOT NULL REFERENCES content(id),
  status text NOT NULL,
  saved boolean NOT NULL,
  unique(user_id,content_id)
);

-- learning
CREATE TABLE assessment_attempt (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id),
  content_id uuid NOT NULL REFERENCES content(id),
  answers jsonb NOT NULL,
  grade integer check(grade between 0 and 100)
);

-- learning
CREATE TABLE practice_attempt (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id),
  content_id uuid NOT NULL REFERENCES content(id),
  response jsonb NOT NULL,
  diagnostic text NOT NULL
);

-- learning
CREATE TABLE achievement (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id),
  badge text NOT NULL,
  edition integer NOT NULL,
  unique(user_id,badge,edition)
);

-- recruitment
CREATE TABLE recruitment_consent (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id) unique,
  granted boolean NOT NULL,
  revoked_at timestamptz
);

-- recruitment
CREATE TABLE collection (
  id uuid PRIMARY KEY,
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
  id uuid PRIMARY KEY,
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
  id uuid PRIMARY KEY,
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
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  org_id uuid NOT NULL REFERENCES organization(id),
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

-- notifications
CREATE TABLE notification (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  recipient_id uuid NOT NULL REFERENCES account(id),
  event_key text NOT NULL,
  category text NOT NULL,
  target_key text NOT NULL,
  read_at timestamptz,
  archived_at timestamptz,
  unique(recipient_id,event_key,category)
);

-- notifications
CREATE TABLE notification_preference (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id) unique,
  inbox_revision bigint NOT NULL DEFAULT 0 CHECK(inbox_revision>=0),
  channels jsonb NOT NULL
);

-- audit
CREATE TABLE audit_event (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid REFERENCES account(id),
  operator_id uuid REFERENCES operator(id),
  action text NOT NULL,
  resource_key text NOT NULL,
  correlation uuid NOT NULL,
  outcome text NOT NULL,
  check(num_nonnulls(user_id,operator_id)<=1)
);

-- audit
CREATE TABLE command_receipt (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  principal text NOT NULL,
  operation text NOT NULL,
  idem_key uuid NOT NULL,
  request_digest text NOT NULL,
  result_ref text,
  unique(principal,operation,idem_key)
);

-- audit
CREATE TABLE webhook_receipt (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  provider text NOT NULL,
  delivery_id text NOT NULL,
  body_digest text NOT NULL,
  payload_cipher bytea NOT NULL,
  attempts integer NOT NULL DEFAULT 0 CHECK(attempts>=0),
  next_run timestamptz NOT NULL DEFAULT now(),
  lease_until timestamptz,
  status text NOT NULL,
  unique(provider,delivery_id)
);

-- audit
CREATE TABLE outbox (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  aggregate_key text NOT NULL,
  aggregate_version bigint NOT NULL,
  event_type text NOT NULL,
  envelope jsonb NOT NULL,
  next_run timestamptz NOT NULL,
  delivered_at timestamptz,
  unique(aggregate_key,aggregate_version,event_type)
);

-- audit
CREATE TABLE consumer_receipt (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  event_id uuid NOT NULL REFERENCES outbox(id),
  consumer text NOT NULL,
  unique(event_id,consumer)
);
CREATE UNIQUE INDEX paid_issue ON bounty(issue_id) WHERE status IN ('active','paused');
CREATE UNIQUE INDEX funding_live ON funding(spec_id) WHERE state <> 'failed';
CREATE UNIQUE INDEX live_claim ON claim(bounty_id,hunter_id) WHERE state IN ('active','submitted');
CREATE UNIQUE INDEX live_ticket ON queue_entry(bounty_id,hunter_id) WHERE state IN ('waiting','offered');
CREATE INDEX fifo ON queue_entry(bounty_id,state,ticket);
CREATE INDEX inbox ON notification(recipient_id,created_at DESC,id DESC);
CREATE INDEX search_issue ON issue(status,remote_updated DESC,id);
CREATE INDEX job_due ON outbox(next_run) WHERE delivered_at IS NULL;
CREATE INDEX owner_history ON claim(hunter_id,created_at DESC,id);
CREATE INDEX review_history ON technical_review(attempt_id,created_at,id);
CREATE INDEX audit_trace ON audit_event(correlation);
CREATE INDEX posting_history ON posting(ledger_id,created_at,id);
