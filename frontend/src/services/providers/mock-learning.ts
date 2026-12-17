import {
  edition,
  type Action,
  type Entry,
  type LearningService,
  type State,
  type Response,
} from "../contracts/learning.ts";
import type { IdentityService } from "../contracts/identity";
import {
  createLibrary,
  toggleSaved,
} from "../../features/marketplace/library.ts";
import {
  catalogue,
  resources,
  pathFor,
  grade,
  fail,
  summarize,
  awards,
} from "../../features/learning/engine.ts";
import { createWorkflows } from "./mock-workflows.ts";
import { evidence } from "../../features/profile/engine.ts";
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
import { changed } from "../contracts/notifications.ts";
export const learningKey = (owner: string) => "mergebase.learning.v1." + owner;
const { paths, lessons, units, challenges } = catalogue;
function validate(r: Response) {
  if (
    !r ||
    typeof r.notes !== "string" ||
    !r.notes.trim() ||
    r.notes.length > 1600 ||
    typeof r.sample !== "string" ||
    r.sample.length > 3000 ||
    typeof r.url !== "string" ||
    r.url.length > 500 ||
    typeof r.checked !== "boolean" ||
    !["", "a", "b"].includes(r.choice)
  )
    fail("Check the response and required notes.");
  if (r.url) {
    let url: URL;
    try {
      url = new URL(r.url);
    } catch {
      return fail("Use a valid HTTPS reference.");
    }
    if (
      !/^https:\/\/[^/]/i.test(r.url) ||
      /[\s\\]/.test(r.url) ||
      url.protocol !== "https:" ||
      url.username ||
      url.password
    )
      return fail("Use an HTTPS address without credentials.");
  }
}
export function options(id: string) {
  const c = challenges.find((x) => x.id === id) ?? fail();
  return Number(id.split("-")[1]) % 2
    ? [c.signal, c.decoy]
    : [c.decoy, c.signal];
}
function apply(s: State, e: Entry) {
  const a = e.action,
    { id, type } = a;
  const path = pathFor(id),
    challenge = challenges.find((c) => c.id === id);
  function once(list: string[]) {
    if (list.includes(id)) return false;
    list.push(id);
    return true;
  }
  switch (type) {
    case "save":
      if (!resources.some((x) => x.id === id)) return fail();
      if (!once(s.saved)) s.saved = s.saved.filter((x) => x !== id);
      break;
    case "enroll":
      if (!paths.some((x) => x.id === id)) return fail();
      if (!once(s.enrolled)) return false;
      break;
    case "begin":
    case "complete":
      if (
        !path ||
        !s.enrolled.includes(path.id) ||
        !lessons.some((l) => l.id === id)
      )
        return fail("Enroll in this path first.");
      if (!once(type === "begin" ? s.started : s.complete)) return false;
      break;
    case "start":
      if (!challenge) return fail();
      if (!once(s.practice)) return false;
      break;
    case "submit": {
      if (!challenge || !s.practice.includes(id))
        return fail("Start this challenge first.");
      validate(a.response);
      const previous = s.submissions.findLast((x) => x.id === id);
      const selected = options(id)[["a", "b"].indexOf(a.response.choice)];
      s.submissions.push({
        version: e.version,
        id,
        ref: e.ref,
        previous: previous?.ref,
        at: e.at,
        response: a.response,
        met: selected === challenge.signal,
      });
      break;
    }
    case "quiz":
      if (
        !units.some((u) => u.id === id) ||
        !path ||
        !s.enrolled.includes(path.id)
      )
        return fail("Enroll before starting this check.");
      if (s.attempts.some((x) => x.id === id && !x.result)) return false;
      s.attempts.push({
        version: e.version,
        id,
        ref: e.ref,
        started: e.at,
        answers: {},
      });
      break;
    case "draft":
    case "grade": {
      const x = s.attempts.find((t) => t.ref === id);
      if (!x || x.version !== e.version || x.result)
        return fail("Attempt unavailable or already submitted.");
      const result = grade(x.id, a.answers, e.version);
      x.answers = a.answers;
      if (type === "grade") {
        x.result = result;
        x.ended = e.at;
      }
      break;
    }
    default:
      return fail();
  }
  return true;
}
export function replay(owner: string, raw: string | null): State {
  const s: State = {
    entries: [],
    enrolled: [],
    started: [],
    complete: [],
    saved: [],
    practice: [],
    submissions: [],
    attempts: [],
  };
  if (raw === null) return s;
  if (raw.length > 2000000) return fail();
  let entries: Entry[];
  try {
    entries = JSON.parse(raw);
  } catch {
    return fail(
      "Unreadable learning history. Restore the local record before retrying.",
    );
  }
  if (!Array.isArray(entries)) return fail();
  for (const [i, e] of entries.entries()) {
    if (
      !e ||
      e.owner !== owner ||
      e.ref !== owner + "-event-" + (i + 1) ||
      !Number.isSafeInteger(e.at) ||
      e.at < (entries[i - 1]?.at ?? 0) ||
      e.at > 253402300799999 ||
      !e.action ||
      typeof e.action.id !== "string" ||
      !Number.isSafeInteger(e.version) ||
      e.version < 1
    )
      return fail();
    if (e.version === edition && !apply(s, e)) return fail();
  }
  s.entries = entries;
  return s;
}
export function learningProjection(db: Pick<Store, "getItem">, owner: string) {
  try {
    const s = replay(owner, db.getItem(learningKey(owner)));
    if (!s.entries.length) return {};
    return {
      learning: summarize(s),
      milestones: awards(s)
        .filter((a) => a.ref)
        .map((a) => a.name),
    };
  } catch {
    return {};
  }
}
export function createLearning(
  db: Store,
  identity: IdentityService,
  dev = false,
  now = Date.now,
): LearningService {
  const current = identity.capture(),
    library = createLibrary(() => db, identity);
  let stamp: string | null | undefined;
  function account() {
    const session = identity.current();
    if (
      !current() ||
      session.state !== "active" ||
      session.account.profile.active !== "Learner" ||
      !session.account.profile.complete ||
      !session.account.grants.includes("workspace")
    )
      return fail("Active Learner workspace required.");
    return session.account;
  }
  function read() {
    const a = account(),
      raw = db.getItem(learningKey(a.id));
    return view(a.id, raw, replay(a.id, raw));
  }
  function view(owner: string, raw: string | null, state: State) {
    let skills: string[] = [];
    const w = createWorkflows(db, dev, undefined, undefined, (g) => {
      skills = [...new Set(evidence(g, owner).work.flatMap((x) => x.skills))];
    });
    const opportunities = w
      .catalog()
      .filter(
        (o) =>
          o.kind === "discover" ||
          (o.kind === "funded" &&
            o.bounty.state === "active" &&
            o.funding === "confirmed" &&
            o.availability === "Available"),
      );
    stamp = raw;
    return {
      state,
      skills,
      opportunities,
      bookmarks: library
        .read()
        .saved.filter((id) => challenges.some((c) => c.id === id)),
    };
  }
  return {
    read,
    apply(action: Action, version: number) {
      const a = account(),
        key = learningKey(a.id),
        raw = db.getItem(key);
      if (
        !action ||
        typeof action.id !== "string" ||
        raw !== stamp ||
        version !== edition
      )
        return fail("Progress changed. Reload before continuing.");
      if (
        action.type === "save" &&
        challenges.some((c) => c.id === action.id)
      ) {
        if (!library.write(toggleSaved(library.read(), action.id)))
          return fail();
        return read();
      }
      const s = replay(a.id, raw);
      const e = {
        action,
        ref: a.id + "-event-" + (s.entries.length + 1),
        owner: a.id,
        version,
        at: now(),
      };
      if (!apply(s, e)) return read();
      const next = JSON.stringify([...s.entries, e]);
      const validated = replay(a.id, next);
      if (db.getItem(key) !== stamp || !current()) return fail();
      db.setItem(key, next);
      if (db.getItem(key) !== next || !current())
        return fail("Progress changed during save. Reload before continuing.");
      changed();
      return view(a.id, next, validated);
    },
  };
}
