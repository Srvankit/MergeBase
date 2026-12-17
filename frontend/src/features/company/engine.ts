import {
  stages,
  type Board,
  type Entry,
  type Tenant,
  type Organization,
  type Candidate,
} from "../../services/contracts/company.ts";
import type { Demo } from "../../services/contracts/identity";
export function denied(): never {
  throw Error(
    "Unavailable or changed. Reload and check organization access, consent and input.",
  );
}
export function canRecruit(t: Tenant, key: Demo) {
  return (
    t.status === "Verified demo" &&
    ["Owner", "Recruiter"].includes(t.members[key] ?? "")
  );
}
function safe(x: string, min = 0, max = 100) {
  return (
    typeof x === "string" &&
    x.trim().length >= min &&
    x.length <= max &&
    !/[<>@\p{C}]|https?:|www\.|(?:\d[ +().-]*){7}/iu.test(x)
  );
}
function organization(p: Organization) {
  const {
    name,
    industry,
    size,
    region,
    website,
    technology,
    goals,
    sponsorship,
    published,
  } = p;
  if (
    ![name, industry, size, technology, goals, sponsorship].every((x) =>
      safe(x, 2),
    ) ||
    !safe(region) ||
    typeof published !== "boolean" ||
    typeof website !== "string" ||
    (website &&
      (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\/?$/i.test(website) ||
        website.length > 160 ||
        !new URL(website).hostname))
  )
    denied();
  return {
    name,
    industry,
    size,
    region,
    website,
    technology,
    goals,
    sponsorship,
    published,
  };
}
export function empty(): Board {
  return {
    people: [],
    saved: [],
    compare: [],
    groups: [],
    threads: [],
    events: [],
  };
}
const fields = {
  Profile: "confirmed profile",
  Save: "slug",
  Remove: "slug",
  Compare: "slug",
  Exclude: "slug",
  Create: "description id title",
  Edit: "description id title",
  Archive: "confirmed id",
  "Add member": "id slug",
  "Remove member": "id slug",
  Send: "confirmed message slug title",
  Accepted: "confirmed id",
  Declined: "confirmed id",
  Withdrawn: "confirmed id",
  Move: "id stage",
} as const;
export function replay(t: Tenant, entries: Entry[]) {
  const b: Board = { ...empty(), profile: t.profile && { ...t.profile } };
  for (const [i, e] of entries.entries()) {
    const { actor, at, id, action: a } = e,
      seat = t.members[actor],
      kind = a.kind;
    if (
      typeof kind !== "string" ||
      !Object.hasOwn(fields, kind) ||
      JSON.stringify(
        Object.keys(a)
          .filter((k) => k !== "kind")
          .sort(),
      ) !== JSON.stringify(fields[kind].split(" ")) ||
      Object.keys(e).length !== 5 ||
      Object.keys(e).sort().join(" ") !== "action actor at id org" ||
      at > 8640000000000000 ||
      id !== t.id + "-" + (i + 1) ||
      e.org !== t.id ||
      !Number.isSafeInteger(at) ||
      at < 1 ||
      at < (entries[i - 1]?.at ?? 0) ||
      !["studio", "ada", "lin"].includes(actor)
    )
      denied();
    const thread = "id" in a ? b.threads.find((x) => x.id === a.id) : undefined;
    const response = kind === "Accepted" || kind === "Declined";
    const slug = "slug" in a ? a.slug : thread?.slug;
    if (
      "slug" in a &&
      (!["ada-demo", "lin-demo", "studio-demo"].includes(a.slug) ||
        a.slug === actor + "-demo")
    )
      denied();
    if (kind === "Profile") {
      if (seat !== "Owner" || a.confirmed !== true) denied();
      b.profile = organization(a.profile);
    } else if (response) {
      if (thread?.slug !== actor + "-demo") denied();
    } else if (!canRecruit(t, actor) || !b.profile) denied();
    const by = response ? "Developer" : (seat ?? denied());
    const event = { id, at, kind, by, slug };
    b.events.push(event);
    switch (a.kind) {
      case "Profile":
        break;
      case "Save":
      case "Compare":
      case "Remove":
      case "Exclude":
      case "Add member":
      case "Remove member": {
        const list =
          "id" in a
            ? b.groups.find((g) => g.id === a.id)?.people
            : kind === "Save" || kind === "Remove"
              ? b.saved
              : b.compare;
        if (!list) denied();
        const add = ["Save", "Compare", "Add member"].includes(kind);
        if (list.includes(a.slug) === add) denied();
        if (add) list.push(a.slug);
        else list.splice(list.indexOf(a.slug), 1);
        break;
      }
      case "Create":
      case "Edit": {
        if (
          !safe(a.title, 2, 60) ||
          !safe(a.description, 0, 200) ||
          b.groups.some(
            (g) =>
              g.id !== a.id &&
              g.title.trim().toLowerCase() === a.title.trim().toLowerCase(),
          )
        )
          denied();
        if (kind === "Create" && a.id === "")
          b.groups.push({
            id,
            title: a.title,
            description: a.description,
            people: [],
          });
        else if (kind === "Edit")
          Object.assign(b.groups.find((x) => x.id === a.id) ?? denied(), {
            title: a.title,
            description: a.description,
          });
        else denied();
        break;
      }
      case "Archive":
        if (a.confirmed !== true || !b.groups.some((g) => g.id === a.id))
          denied();
        b.groups = b.groups.filter((g) => g.id !== a.id);
        break;
      case "Send":
        if (
          a.confirmed !== true ||
          !safe(a.title, 4, 80) ||
          !safe(a.message, 20, 500) ||
          b.threads.some((x) => x.slug === a.slug)
        )
          denied();
        b.threads.push({
          id,
          organization: t.label,
          sender: by,
          title: a.title,
          message: a.message,
          slug: a.slug,
          status: "Pending",
          stage: null,
          history: [event],
        });
        break;
      case "Accepted":
      case "Declined":
      case "Withdrawn":
        if (!thread || thread.status !== "Pending" || a.confirmed !== true)
          denied();
        thread.status = a.kind;
        if (kind === "Accepted") thread.stage = "Accepted";
        thread.history.push(event);
        break;
      case "Move":
        if (
          !thread ||
          thread.status !== "Accepted" ||
          !stages.includes(a.stage) ||
          a.stage === thread.stage
        )
          denied();
        thread.stage = a.stage;
        break;
      default:
        denied();
    }
  }
  return b;
}
export const comparisonLimit = 4;
export function comparison(people: Candidate[], refs: string[]) {
  const ids = new Set(refs);
  const visible = people.filter((c) => ids.delete(c.slug));
  return visible.length >= 2 && visible.length <= comparisonLimit
    ? visible
    : [];
}
export function directoryPage(results: Candidate[] | null, requested: number) {
  const size = 2,
    total = results?.length ?? 0,
    pages = Math.ceil(total / size);
  const page =
    Number.isSafeInteger(requested) && requested >= 0
      ? Math.min(requested, Math.max(0, pages - 1))
      : 0;
  return {
    page,
    pages,
    total,
    items: results?.slice(page * size, (page + 1) * size) ?? [],
  };
}
export const filters = [
  "Any evidence",
  "Self-reported",
  "Contributions",
  "Learning",
  "Assessment",
  "Practice",
  "Passport",
];
export function discover(
  people: Candidate[],
  query: string,
  filter: string,
  skill: string,
  repo: string,
  reverse: boolean,
) {
  if (!filters.includes(filter) || !safe(query) || !safe(skill) || !safe(repo))
    return null;
  const match = (s: string, v: string) =>
    s.toLowerCase().includes(v.trim().toLowerCase());
  const seen = new Set<string>();
  return people
    .filter((c) => {
      if (
        typeof c.slug !== "string" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.slug) ||
        seen.has(c.slug)
      )
        return false;
      seen.add(c.slug);
      return true;
    })
    .filter((c) => {
      const skills = [
        ...(filter === "Contributions" ? [] : (c.skills ?? [])),
        ...(filter === "Self-reported"
          ? []
          : (c.work?.flatMap((w) => w.skills) ?? [])),
      ];
      return (
        [
          true,
          c.skills?.length,
          c.work?.length,
          c.learning?.modules || c.learning?.paths.length,
          c.learning?.passed,
          c.learning?.practice,
          c.passport,
        ][filters.indexOf(filter)] &&
        (!skill || skills.some((x) => match(x, skill))) &&
        (!repo || c.work?.some((w) => match(w.repository, repo))) &&
        [
          c.name,
          c.headline,
          ...skills,
          ...(c.interests ?? []),
          ...(c.work?.flatMap((w) => [w.title, w.repository, ...w.context]) ??
            []),
        ].some((x) => match(x, query))
      );
    })
    .sort(
      (a, b) =>
        (reverse ? -1 : 1) *
        (a.name.localeCompare(b.name, "en") || a.slug.localeCompare(b.slug)),
    );
}
