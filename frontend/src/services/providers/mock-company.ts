import { changed } from "../contracts/notifications.ts";
import { tenants } from "../../mocks/company.ts";
import {
  canRecruit,
  comparisonLimit,
  denied,
  empty,
  replay,
} from "../../features/company/engine.ts";
import { createProfiles } from "./mock-profile.ts";
import { createIdentity, sessionKey, publicSlug } from "./mock-identity.ts";
import type { Demo, IdentityService } from "../contracts/identity";
import type {
  Tenant,
  Entry,
  CompanyService,
  Candidate,
  Workspace,
  Command,
} from "../contracts/company";
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const prefix = "mergebase.company.v1.";
const subjects: Demo[] = ["ada", "lin", "studio"];
export function createCompany(
  db: Store,
  s: IdentityService,
  dev: boolean,
  clock: () => number = Date.now,
): CompanyService {
  const fresh = s.capture(),
    profiles = createProfiles(db, s, dev),
    stamps = new Map<string, string>();
  function actor(role: "Hunter" | "Company") {
    const x = s.current();
    if (
      !fresh() ||
      x.state !== "active" ||
      x.account.status !== "active" ||
      x.account.profile.active !== role ||
      !x.account.profile.roles.includes(role) ||
      !x.account.grants.includes("workspace")
    )
      denied();
    return x.account.key;
  }
  function candidate(key: Demo): Candidate | null {
    const user = createIdentity(
      {
        getItem: (k) => (k === sessionKey ? key : db.getItem(k)),
        setItem: denied,
        removeItem: denied,
      },
      dev,
    ).current();
    if (
      user.state !== "active" ||
      !user.account.profile.recruiters ||
      !user.account.profile.roles.includes("Hunter")
    )
      return null;
    const card = profiles.lookup(publicSlug(key));
    if (!card) return null;
    const {
      slug,
      name,
      headline,
      bio,
      skills,
      interests,
      learning,
      milestones,
      passport,
      badges,
      work,
    } = card;
    return {
      slug,
      name,
      headline,
      bio,
      skills,
      interests,
      learning,
      milestones,
      passport,
      badges,
      work: work?.map(({ repository, title, skills, context, at }) => ({
        repository,
        title,
        skills,
        context,
        at,
      })),
    };
  }
  const choice = (key: Demo) => prefix + "selected." + key;
  const options = (key: Demo) =>
    tenants.filter((t) => t.members[key] && t.status !== "Restricted");
  let selected: string | undefined;
  function active() {
    const key = actor("Company"),
      list = options(key),
      token = db.getItem(choice(key)) ?? "";
    if (token && !/^[a-z]+:[a-f0-9-]{36}$/.test(token)) denied();
    if (selected !== undefined && selected !== token) denied();
    selected = token;
    const t =
      (token ? list.find((x) => x.id === token.split(":")[0]) : list[0]) ??
      denied();
    return { key, list, t };
  }
  function load(t: Tenant) {
    const k = prefix + t.id,
      raw = db.getItem(k) ?? "[]";
    if (raw.length > 2000000) denied();
    const rows: Entry[] = JSON.parse(raw);
    if (!Array.isArray(rows)) denied();
    return { k, raw, rows, b: replay(t, rows) };
  }
  function read(): Workspace {
    const { key, list, t } = active(),
      { raw, b } = load(t),
      seat = t.members[key] ?? denied(),
      recruit = !!b.profile && canRecruit(t, key);
    const base = {
      id: t.id,
      label: t.label,
      status: t.status,
      seat,
      members: Object.values(t.members),
      choices: list.map(({ id, label }) => ({ id, label })),
      recruit,
    };
    stamps.set(t.id, raw);
    if (!recruit) return { ...base, ...empty(), profile: b.profile };
    const people = subjects
      .filter((x) => x !== key)
      .map(candidate)
      .filter((x) => x !== null);
    const visible = (slug: string) => people.some((x) => x.slug === slug);
    return {
      ...base,
      profile: b.profile,
      people,
      compare: b.compare.filter(visible),
      saved: b.saved.filter(visible),
      threads: b.threads.filter((x) => visible(x.slug)),
      groups: b.groups.map((g) => ({ ...g, people: g.people.filter(visible) })),
      events: b.events.filter((e) => !e.slug || visible(e.slug)),
    };
  }
  function append(t: Tenant, actor: Demo, action: Command) {
    const { raw, k, rows } = load(t);
    if (stamps.get(t.id) !== raw) denied();
    rows.push({
      org: t.id,
      id: t.id + "-" + (rows.length + 1),
      at: clock(),
      actor,
      action,
    });
    replay(t, rows);
    const data = JSON.stringify(rows);
    if (!fresh() || data.length > 2000000 || (db.getItem(k) ?? "[]") !== raw)
      denied();
    db.setItem(k, data);
    if (db.getItem(k) !== data) denied();
    changed();
  }
  function inbox() {
    const key = actor("Hunter");
    if (!candidate(key)) return [];
    return tenants
      .filter((t) => t.status === "Verified demo")
      .flatMap((t) => {
        const { b, raw } = load(t);
        stamps.set(t.id, raw);
        return b.threads
          .filter((x) => x.slug === publicSlug(key))
          .map((x) => ({ ...x, stage: null }));
      });
  }
  return {
    read,
    inbox,
    select(id) {
      const { key, list } = active();
      if (!list.some((x) => x.id === id)) denied();
      db.setItem(choice(key), id + ":" + crypto.randomUUID());
      changed();
    },
    apply(input) {
      const action: Command = JSON.parse(JSON.stringify(input));
      const { t, key } = active();
      if (
        stamps.get(t.id) !== load(t).raw ||
        ["Accepted", "Declined"].includes(action.kind)
      )
        denied();
      const before = stamps.get(t.id);
      const board = read();
      if (before !== stamps.get(t.id)) denied();
      if (action.kind !== "Profile" && !board.recruit) denied();
      if ("slug" in action && !board.people.some((x) => x.slug === action.slug))
        denied();
      if (action.kind === "Compare" && board.compare.length >= comparisonLimit)
        denied();
      if (
        (action.kind === "Move" || action.kind === "Withdrawn") &&
        !board.threads.some((x) => x.id === action.id)
      )
        denied();
      append(t, key, action);
      return read();
    },
    respond(id, kind, confirmed) {
      const key = actor("Hunter"),
        t =
          tenants.find(
            (x) => id.startsWith(x.id + "-") && x.status === "Verified demo",
          ) ?? denied();
      if (
        confirmed !== true ||
        !["Accepted", "Declined"].includes(kind) ||
        !candidate(key)
      )
        denied();
      append(t, key, { kind, id, confirmed });
      return inbox();
    },
    published(id) {
      const t = tenants.find((x) => x.id === id && x.status !== "Restricted");
      if (!t) return null;
      const p = load(t).b.profile;
      return p?.published ? p : null;
    },
  };
}
