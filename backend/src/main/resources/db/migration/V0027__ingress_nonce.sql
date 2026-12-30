SET LOCAL lock_timeout = '3s';
CREATE TABLE mergebase.ingress_nonce (
    deployment_id varchar(64) NOT NULL CHECK (deployment_id ~ '^[a-z0-9][a-z0-9-]{0,63}$'),
    realm varchar(11) NOT NULL CHECK (realm IN ('participant','staff')),
    key_version varchar(32) NOT NULL CHECK (key_version ~ '^[a-z0-9][a-z0-9-]{0,31}$'),
    nonce_digest bytea NOT NULL CHECK (octet_length(nonce_digest)=32),
    expires_at timestamptz NOT NULL CHECK (isfinite(expires_at)),
    PRIMARY KEY (deployment_id,realm,key_version,nonce_digest)
);
CREATE INDEX ingress_expiry ON mergebase.ingress_nonce(expires_at);
REVOKE ALL ON mergebase.ingress_nonce FROM PUBLIC;

CREATE FUNCTION mergebase.reserve_ingress(site text, scope_name text, kid text, digest_value bytea, signed_at bigint)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER STRICT
SET search_path = pg_catalog, pg_temp SET lock_timeout = '1s'
AS $$
DECLARE
    observed timestamptz := pg_catalog.clock_timestamp();
    epoch_now bigint := pg_catalog.floor(pg_catalog.date_part('epoch', observed))::bigint;
BEGIN
    IF signed_at NOT BETWEEN epoch_now-30 AND epoch_now+30
        OR scope_name NOT IN ('participant','staff')
        OR site !~ '^[a-z0-9][a-z0-9-]{0,63}$' OR kid !~ '^[a-z0-9][a-z0-9-]{0,31}$'
        OR pg_catalog.octet_length(digest_value)<>32 THEN RETURN false; END IF;
    DELETE FROM mergebase.ingress_nonce n WHERE n.ctid IN (
        SELECT x.ctid FROM mergebase.ingress_nonce x WHERE x.expires_at <= observed
        ORDER BY x.expires_at LIMIT 500 FOR UPDATE SKIP LOCKED
    );
    INSERT INTO mergebase.ingress_nonce VALUES
        (site,scope_name,kid,digest_value,observed + interval '120 seconds')
        ON CONFLICT DO NOTHING;
    RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION mergebase.reserve_ingress(text,text,text,bytea,bigint) FROM PUBLIC;
DO $$ BEGIN
    EXECUTE format('REVOKE ALL ON mergebase.ingress_nonce FROM %I',current_database()||'_app');
    EXECUTE format('GRANT EXECUTE ON FUNCTION mergebase.reserve_ingress(text,text,text,bytea,bigint) TO %I',current_database()||'_app');
END $$;
