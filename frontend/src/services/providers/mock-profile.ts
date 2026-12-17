import { accountId } from "../../features/integration/references.ts";
import { learningKey, learningProjection } from "./mock-learning.ts";
import {
  createIdentity,
  identity,
  profileKey,
  publicSlug,
  sessionKey,
  subjectFor,
} from "./mock-identity.ts";
import { specimen } from "../../mocks/admin.ts";
import { createWorkflows, storageKey } from "./mock-workflows.ts";
import {
  evidence,
  version,
  settledCount,
} from "../../features/profile/engine.ts";
import {
  defaults,
  validPublication,
  ProfileError,
  type ProfileService,
  type PublicCard,
  type Preferences,
} from "../contracts/profile.ts";
import type { Account, IdentityService } from "../contracts/identity";
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
function fail(): never {
  throw new ProfileError("Profile unavailable. Reload and check access.");
}
export function createProfiles(
  db: Store,
  session: IdentityService,
  dev = false,
  now = Date.now,
): ProfileService {
  const current = session.capture();
  let stamp = "";
  const revision = (a: Account) =>
    JSON.stringify([
      a.id,
      db.getItem(profileKey(a.key)),
      db.getItem(storageKey),
      db.getItem(learningKey(a.id)),
    ]);
  function active() {
    const s = session.current();
    if (
      !current() ||
      s.state !== "active" ||
      s.account.profile.active !== "Hunter" ||
      !s.account.grants.includes("workspace")
    )
      return fail();
    return s.account;
  }
  function project(a: Account, passport = false) {
    const school = learningProjection(db, a.id);
    const p = a.profile,
      slug = publicSlug(a.key),
      pub = p.publication ?? defaults();
    let result: ReturnType<typeof evidence> = { work: [], excluded: 0 };
    createWorkflows(db, dev, undefined, undefined, (g) => {
      result = evidence(g, a.id);
    });
    const { work, excluded } = result;
    const base = {
      subject: String(a.id),
      slug,
      name: p.name,
      headline: p.headline,
    };
    const featured = pub.featured.filter((id) => work.some((w) => w.id === id));
    // No legacy payment has an independent winner join. SET-901 is never executed.
    const settled = settledCount(work, [
      {
        ...specimen.payment,
        funding: {
          id: specimen.funding,
          bounty: specimen.bounty,
          confirmed: specimen.confirmed,
          allocation: specimen.allocation,
          currency: specimen.currency,
        },
        fundingId: specimen.funding,
        resolution: specimen.decision,
        subject: accountId(specimen.author),
        winner: specimen.winner,
        bounty: specimen.bounty,
      },
    ]);
    const card: PublicCard = {
      ...school,
      ...base,
      work,
      featured,
      bio: p.bio,
      skills: [...p.skills],
      interests: [...p.interests],
      connection: a.connection,
      badges: true,
      passport: true,
      settled,
    };
    const preview: PublicCard | null =
      p.visible && p.publication
        ? {
            ...base,
            passport: pub.passport,
            ...((passport ? pub.passport && pub.education : pub.learning) &&
              school.learning && { learning: school.learning }),
            ...(!passport &&
              pub.milestones &&
              school.milestones && { milestones: school.milestones }),
            ...(pub.bio && { bio: p.bio }),
            ...(pub.skills && { skills: [...p.skills] }),
            ...(pub.interests && { interests: [...p.interests] }),
            ...(pub.history && { work, featured, badges: pub.badges }),
            ...(pub.connection &&
              a.connection === "Connected" && { connection: a.connection }),
            ...(pub.financial && pub.history && { settled }),
          }
        : null;
    const preferences: Preferences = {
      visible: !!preview,
      recruiters: p.recruiters,
      headline: p.headline,
      bio: p.bio,
      publication: { ...defaults(), ...pub, featured },
    };
    return { card, preview, preferences, excluded };
  }
  function lookup(slug: string, passport = false) {
    const key = subjectFor(slug);
    if (!key || key === "restricted") return null;
    const s = createIdentity(
      {
        getItem: (k) => (k === sessionKey ? key : db.getItem(k)),
        setItem: fail,
        removeItem: fail,
      },
      dev,
    ).current();
    if (
      s.state !== "active" ||
      !s.account.profile.visible ||
      !s.account.profile.publication
    )
      return null;
    return project(s.account, passport).preview;
  }
  function owner() {
    const a = active(),
      before = revision(a);
    if (
      JSON.stringify(
        JSON.parse(db.getItem(profileKey(a.key)) ?? "null")?.profile,
      ) !== JSON.stringify(a.profile)
    )
      return fail();
    const result = project(a);
    if (before !== revision(a)) return fail();
    stamp = before;
    return result;
  }
  return {
    lookup,
    owner,
    save(p) {
      const a = active();
      if (
        !stamp ||
        stamp !== revision(a) ||
        !validPublication(p.publication) ||
        typeof p.visible !== "boolean" ||
        typeof p.recruiters !== "boolean" ||
        typeof p.bio !== "string" ||
        typeof p.headline !== "string"
      )
        return fail();
      const rows = project(a).card.work!;
      if (p.publication.featured.some((id) => !rows.some((w) => w.id === id)))
        return fail();
      stamp = "";
      session.save({
        ...a.profile,
        headline: p.headline,
        bio: p.bio,
        visible: p.visible,
        recruiters: p.recruiters,
        publication: structuredClone(p.publication),
      });
      return owner();
    },
    snapshot(slug) {
      const card = lookup(slug, true);
      if (!card?.passport) return fail();
      const generated = new Date(now()).toISOString(),
        id = "MB-" + card.subject;
      return {
        card,
        id,
        snapshot: id + "-" + generated,
        generated,
        policy: version,
        visibility: Object.keys(card),
      };
    },
  };
}
export const profiles = () =>
  createProfiles(
    localStorage,
    identity,
    process.env.NODE_ENV === "development",
  );
