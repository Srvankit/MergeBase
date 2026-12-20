SET LOCAL lock_timeout='3s';

CREATE TABLE organization (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    slug text NOT NULL UNIQUE CHECK(length(slug) BETWEEN 1 AND 100 AND slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    label text NOT NULL CHECK(length(label) BETWEEN 1 AND 200 AND btrim(label)=label AND label !~ '[[:cntrl:]]'),
    verification text NOT NULL DEFAULT 'pending'
        CHECK(verification IN ('pending','verified','failed','restricted')),
    profile jsonb NOT NULL CHECK(jsonb_typeof(profile)='object'
        AND profile ?& ARRAY['name','industry','size','region','technology','goals','sponsorship']
        AND profile - ARRAY['name','industry','size','region','technology','goals','sponsorship','website']='{}'::jsonb),
    published boolean NOT NULL DEFAULT false,
    CHECK (updated_at>=created_at)
);

CREATE TABLE membership (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    org_id uuid NOT NULL REFERENCES organization(id),
    user_id uuid NOT NULL REFERENCES account(id),
    seat text NOT NULL CHECK(seat IN ('owner','recruiter','viewer')),
    active boolean NOT NULL,
    UNIQUE(org_id,user_id),
    CHECK (updated_at>=created_at)
);
CREATE UNIQUE INDEX one_company_owner ON membership(org_id) WHERE active AND seat='owner';
CREATE INDEX membership_account ON membership(user_id,org_id) WHERE active;
REVOKE ALL ON organization,membership FROM PUBLIC;

CREATE FUNCTION company_boundary() RETURNS trigger LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF TG_OP='UPDATE' THEN
        IF (NEW.id,NEW.created_at,NEW.slug,NEW.label) IS DISTINCT FROM (OLD.id,OLD.created_at,OLD.slug,OLD.label)
            OR (NEW.verification<>OLD.verification AND (OLD.verification,NEW.verification) NOT IN
                (('pending','verified'),('pending','failed'),('verified','restricted'),('restricted','pending'))) THEN
            RAISE EXCEPTION 'Invalid company transition' USING ERRCODE='23514';
        END IF;
        NEW.version:=OLD.version+1;
        NEW.updated_at:=clock_timestamp();
    ELSIF NEW.verification<>'pending' THEN
        RAISE EXCEPTION 'Invalid initial verification' USING ERRCODE='23514';
    END IF;
    IF EXISTS (SELECT FROM jsonb_each(NEW.profile) p WHERE jsonb_typeof(p.value)<>'string'
        OR length(NEW.profile->>p.key)>2000 OR (NEW.profile->>p.key) ~ '[[:cntrl:]]')
        OR btrim(NEW.profile->>'name')='' OR NEW.profile->>'website' !~ '^https://[^/@[:space:]]+([/?#]|$)' THEN
        RAISE EXCEPTION 'Invalid profile' USING ERRCODE='23514';
    END IF;
    RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION company_boundary() FROM PUBLIC;
CREATE TRIGGER company_fields BEFORE INSERT OR UPDATE ON organization
    FOR EACH ROW EXECUTE FUNCTION company_boundary();

-- The unique index enforces at most one. A deferred check permits atomic bootstrap.
CREATE FUNCTION required_owner() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE tenant uuid;
BEGIN
    IF TG_TABLE_NAME='organization' THEN tenant:=NEW.id;
    ELSIF TG_OP='DELETE' THEN tenant:=OLD.org_id;
    ELSE tenant:=NEW.org_id; END IF;
    PERFORM FROM mergebase.organization WHERE id=tenant FOR UPDATE;
    IF FOUND AND NOT EXISTS (SELECT FROM mergebase.membership WHERE org_id=tenant AND active AND seat='owner') THEN
        RAISE EXCEPTION 'Active owner required' USING ERRCODE='23514';
    END IF;
    RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION required_owner() FROM PUBLIC;
CREATE CONSTRAINT TRIGGER owner_at_creation AFTER INSERT ON organization
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION required_owner();
CREATE CONSTRAINT TRIGGER owner_continuity AFTER UPDATE OR DELETE ON membership
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION required_owner();

CREATE FUNCTION seat_boundary() RETURNS trigger LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF OLD.seat='owner' OR NEW.seat='owner' OR (NEW.id,NEW.created_at,NEW.org_id,NEW.user_id) IS DISTINCT FROM
       (OLD.id,OLD.created_at,OLD.org_id,OLD.user_id) THEN
        RAISE EXCEPTION 'Membership identity is immutable' USING ERRCODE='23514';
    END IF;
    NEW.version:=OLD.version+1;
    NEW.updated_at:=clock_timestamp();
    RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION seat_boundary() FROM PUBLIC;
CREATE TRIGGER seat_fields BEFORE UPDATE ON membership FOR EACH ROW EXECUTE FUNCTION seat_boundary();
