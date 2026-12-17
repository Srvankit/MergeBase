import { accountId } from "../../features/integration/references.ts";
import {
  roles,
  IdentityError,
  type Demo,
  type Account,
  type IdentityService,
  type Session,
  type Progress,
  type Connection,
  type Capability,
} from "../contracts/identity.ts";
import { personas, type Actor } from "../contracts/workflows.ts";
import type { Id } from "../../types/domain";
import {
  initial,
  firstMissing,
  stages,
  validProgress,
  profileErrors,
} from "../../features/identity/model.ts";
export const sessionKey = "mergebase.session.v1";
export const profileKey = (key: Demo) => "mergebase.identity.v1." + key;
const people = {
  ada: ["Ada Vale", "ada-demo"],
  lin: ["Lin Park", "lin-demo"],
  studio: ["New contributor", "studio-demo"],
  restricted: ["Restricted demo", "restricted-demo"],
} as const;
export const publicSlug = (key: Demo) => people[key][1];
export const subjectFor = (slug: string) =>
  (Object.keys(people) as Demo[]).find((key) => publicSlug(key) === slug);
const known = (k: unknown): k is Demo =>
  typeof k === "string" && Object.hasOwn(people, k);
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
function denied(): never {
  throw new IdentityError(
    "access",
    "This action is unavailable for the current demo.",
  );
}
function invalid(): never {
  throw new IdentityError(
    "input",
    "Check the demo profile and required steps.",
  );
}
function unavailable(): never {
  throw new IdentityError(
    "storage",
    "Browser storage unavailable. Enable local storage and retry.",
  );
}
const connections: Connection[] = [
  "Connected",
  "Disconnected",
  "Failed",
  "Cancelled",
];
function fixture(
  key: Demo,
  profile: Progress,
  connection: Connection,
): Account {
  const restricted = key === "restricted";
  const grants: Capability[] = restricted ? [] : ["workspace", "proposal"];
  if (key === "ada" || key === "lin") grants.push("participate");
  return {
    key,
    id: accountId(key),
    status: restricted ? "restricted" : "active",
    profile,
    connection,
    available: restricted ? [] : roles,
    grants,
    github:
      connection === "Connected"
        ? { id: ("demo-gh-" + key) as Id<"github-user">, login: people[key][1] }
        : undefined,
    verification: {
      email: key === "ada" ? "Simulated" : "Not verified",
      repository: key === "lin" ? "Pending" : "Not verified",
      company: "Not verified",
      financial: "Verification required",
    },
  };
}
export function createIdentity(
  store: Store,
  development = false,
): IdentityService {
  let snapshot: Session = { state: "out" },
    guest: Actor = "Ada";
  const listeners = new Set<() => void>();
  let generation = 0;
  function matchesStorage() {
    const expected =
      "account" in snapshot
        ? snapshot.account.key
        : snapshot.state === "out"
          ? null
          : snapshot.state === "expired"
            ? "expired"
            : undefined;
    try {
      return (
        expected !== undefined &&
        (store.getItem(sessionKey) ?? null) === expected
      );
    } catch {
      return false;
    }
  }
  const publish = (s: Session) => {
    snapshot = s;
    listeners.forEach((f) => f());
  };
  function load(key: Demo) {
    const raw = store.getItem(profileKey(key));
    if (raw && raw.length < 16000) {
      try {
        const { profile: p, connection } = JSON.parse(raw);
        if (
          validProgress(p) &&
          connections.includes(connection) &&
          !Object.keys(profileErrors(p)).length
        ) {
          const missing = firstMissing(p),
            steps = stages(p);
          if (missing) {
            p.complete = false;
            if (steps.indexOf(p.stage) > steps.indexOf(missing))
              p.stage = missing;
          }
          return fixture(key, p, connection);
        }
      } catch {
        /* Resume from a clean fixture on invalid input. */
      }
    }
    const [name, handle] = people[key];
    return fixture(key, initial(name, handle), "Disconnected");
  }
  function show(a: Account) {
    publish({
      state:
        a.status === "restricted"
          ? "restricted"
          : a.profile.complete
            ? "active"
            : "incomplete",
      account: a,
    });
  }
  function restore() {
    generation++;
    try {
      const key = store.getItem(sessionKey);
      if (key === null) return publish({ state: "out" });
      if (key === "expired") return publish({ state: "expired" });
      if (!known(key) || (!development && key === "restricted"))
        return publish({ state: "error" });
      show(load(key));
    } catch {
      publish({ state: "error" });
    }
  }
  restore();
  function active() {
    if (!matchesStorage()) denied();
    if (snapshot.state !== "active" && snapshot.state !== "incomplete")
      denied();
    return snapshot.account;
  }
  function write(key: string, value: string) {
    try {
      if (store.getItem(key) !== value) store.setItem(key, value);
    } catch {
      unavailable();
    }
  }
  function persist(key: Demo, p: Progress, connection: Connection) {
    if (!validProgress(p) || Object.keys(profileErrors(p)).length) invalid();
    write(profileKey(key), JSON.stringify({ profile: p, connection }));
  }
  function start(key: Demo) {
    if (!known(key) || (!development && key === "restricted")) denied();
    let account: Account;
    try {
      account = load(key);
    } catch {
      unavailable();
    }
    write(sessionKey, key);
    generation++;
    guest = "Ada";
    show(account);
  }
  function update(p: Progress, connection = active().connection) {
    const { key, profile } = active();
    persist(key, p, connection);
    if (profile.complete && (p.active !== profile.active || !p.complete))
      generation++;
    show(fixture(key, structuredClone(p), connection));
  }
  return {
    current: () => snapshot,
    capture() {
      const revision = generation;
      const captured = snapshot;
      return () => {
        if (revision !== generation || !matchesStorage()) return false;
        if (captured.state !== "active") return true;
        try {
          const raw = store.getItem(profileKey(captured.account.key));
          if (!raw || raw.length >= 16000) return false;
          const profile = JSON.parse(raw).profile;
          return (
            profile?.complete === true &&
            profile.active === captured.account.profile.active
          );
        } catch {
          return false;
        }
      };
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    restore,
    start,
    hasRegistration() {
      try {
        return !!store.getItem(profileKey("studio"));
      } catch {
        return false;
      }
    },
    register(name, handle) {
      const p = initial(name.trim(), handle.trim());
      if (Object.keys(profileErrors(p)).length) invalid();
      if (this.hasRegistration())
        throw new IdentityError(
          "conflict",
          "A local registration already exists. Resume your studio demo from sign in.",
        );
      persist("studio", p, "Disconnected");
      start("studio");
    },
    end() {
      try {
        store.removeItem(sessionKey);
      } catch {
        unavailable();
      }
      guest = "Ada";
      generation++;
      publish({ state: "out" });
    },
    expire() {
      active();
      write(sessionKey, "expired");
      generation++;
      publish({ state: "expired" });
    },
    save(p) {
      const a = active();
      if (!validProgress(p) || p.roles.some((r) => !a.available.includes(r)))
        invalid();
      const steps = stages(p),
        missing = firstMissing(p);
      if (missing && steps.indexOf(missing) < steps.indexOf(p.stage)) invalid();
      update({ ...p, complete: a.profile.complete && !missing });
    },
    finish() {
      const p = active().profile;
      if (p.stage !== "Review" || firstMissing(p)) invalid();
      update({ ...p, complete: true });
    },
    switchRole(role) {
      const a = active();
      if (
        !a.profile.complete ||
        !a.available.includes(role) ||
        !a.profile.roles.includes(role)
      )
        denied();
      update({ ...a.profile, active: role });
    },
    connect(connection) {
      if (!connections.includes(connection)) invalid();
      update(active().profile, connection);
    },
    scope() {
      if (
        !matchesStorage() ||
        (snapshot.state !== "out" && !("account" in snapshot))
      )
        return {
          owner: "restricted",
          actor: "Restricted",
          write: false,
          participate: false,
        };
      if (snapshot.state === "out")
        return {
          owner: "guest",
          actor: guest,
          write: true,
          participate: development,
        };
      if (!("account" in snapshot)) denied();
      const a = snapshot.account;
      return {
        owner: a.key,
        hunter: a.profile.active === "Hunter",
        maintainer:
          snapshot.state === "active" &&
          a.profile.active === "Maintainer" &&
          a.grants.includes("workspace"),
        funder: a.profile.active === "Funder" && a.grants.includes("workspace"),
        actor:
          a.key === "ada"
            ? "Ada"
            : a.key === "lin"
              ? "Lin"
              : a.key === "restricted"
                ? "Restricted"
                : "Unverified",
        write: snapshot.state === "active" && a.grants.includes("proposal"),
        participate:
          development &&
          snapshot.state === "active" &&
          a.grants.includes("participate"),
      };
    },
    scenario(actor) {
      if (!development || snapshot.state !== "out" || !personas.includes(actor))
        denied();
      guest = actor;
      publish({ state: "out" });
    },
  };
}
const browser: Store = {
  getItem: (k) =>
    typeof window === "undefined" ? null : localStorage.getItem(k),
  setItem: (k, v) => localStorage.setItem(k, v),
  removeItem: (k) => localStorage.removeItem(k),
};
export const identity = createIdentity(
  browser,
  process.env.NODE_ENV === "development",
);
