import type { Account, IdentityService, Role } from "../contracts/identity";
import {
  type SettingsService,
  type NotificationService,
  type Notice,
  type Category,
  type Action,
  type Snapshot,
} from "../contracts/notifications.ts";
import { allocationTime } from "../../features/admin/controls.ts";
import { permissions } from "../../mocks/maintainer.ts";
import { createWorkflows, sponsorConflict } from "./mock-workflows.ts";
import { createCompany } from "./mock-company.ts";
import { learningKey, replay } from "./mock-learning.ts";
import { edition } from "../contracts/learning.ts";
import { profileKey } from "./mock-identity.ts";
import {
  fail,
  parse,
  ordered,
  validate,
  seats,
  funding,
} from "../../features/notifications/engine.ts";
import { safeReturn, profileErrors } from "../../features/identity/model.ts";
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export const noticeKey = (id: string) => "mergebase.notifications.v1." + id;
type Time = Notice["createdAt"];
function timestamp(n: number) {
  return new Date(n).toISOString() as Time;
}
export function accountGuard(db: Store, s: IdentityService) {
  const current = s.capture(),
    session = s.current();
  if (
    session.state !== "active" ||
    session.account.status !== "active" ||
    !session.account.grants.includes("workspace")
  )
    fail();
  const a = session.account,
    raw = db.getItem(profileKey(a.key));
  if (!raw) fail();
  try {
    const stored = JSON.parse(raw);
    if (
      JSON.stringify(stored?.profile) !== JSON.stringify(a.profile) ||
      stored?.connection !== a.connection
    )
      fail();
  } catch {
    fail();
  }
  return () => {
    if (
      !current() ||
      s.current() !== session ||
      !raw ||
      db.getItem(profileKey(a.key)) !== raw
    )
      fail();
    return a;
  };
}
function exportPreview(a: Account) {
  const { name, handle, bio, headline, interests } = a.profile;
  return { name, handle, bio, headline, interests: [...interests] };
}
export function settings(db: Store, s: IdentityService): SettingsService {
  const guard = accountGuard(db, s);
  return {
    preview: () => exportPreview(guard()),
    connect: (connected: boolean, confirmed: boolean) => {
      guard();
      if (typeof connected !== "boolean" || confirmed !== true) fail();
      s.connect(connected ? "Connected" : "Disconnected");
    },
    save(p: Account["profile"], confirmed: boolean) {
      const a = guard();
      if (confirmed !== true) fail();
      const { name, handle, headline, bio, interests, notifications, active } =
        p;
      const next = {
        ...a.profile,
        name,
        handle,
        headline,
        bio,
        interests,
        notifications,
        active,
      };
      if (
        !active ||
        !a.profile.roles.includes(active) ||
        Object.keys(profileErrors(next)).length ||
        /[<>]/.test(name + headline + bio)
      )
        fail();
      s.save(next);
    },
  };
}
function events(db: Store, s: IdentityService, a: Account, dev: boolean) {
  const items: Notice[] = [];
  const wall = Date.now();
  function add(
    role: Role,
    category: Category,
    source: string,
    at: number,
    title: string,
    message: string,
    path: string,
  ) {
    if (
      !a.profile.roles.includes(role) ||
      !Number.isSafeInteger(at) ||
      at < 0 ||
      at > 253402300799999 ||
      ([
        "Organization",
        "Recruitment",
        "Learning",
        "Achievements",
        "Practice",
      ].includes(category) &&
        at > wall) ||
      !Number.isFinite(new Date(at).getTime())
    )
      return;
    const route = "/workspace/" + role.toLowerCase() + "/" + path;
    items.push({
      recipientId: a.id,
      id: [a.id, category, source].join(":") as Notice["id"],
      category,
      role,
      createdAt: timestamp(at),
      title,
      message,
      readAt: null,
      archived: false,
      target:
        a.profile.active === role && safeReturn(route) === route ? route : null,
    });
  }
  createWorkflows(db, dev, undefined, undefined, (g, receipts, signals) => {
    for (const r of receipts) {
      if (r.owner !== a.key || !a.grants.includes("proposal") || !r.respondedAt)
        continue;
      const id = r.id + "-" + r.reference + "-" + r.state;
      add(
        "Funder",
        "Funding",
        id,
        r.respondedAt,
        funding[r.state],
        r.state === "unknown"
          ? "Confirm provider status before any retry."
          : "Simulated funding response · no payout.",
        "transactions",
      );
      if (r.state === "confirmed")
        add(
          "Funder",
          "Marketplace",
          id,
          r.respondedAt,
          "Bounty activated",
          "Confirmed simulated funding opened the listing.",
          "bounties",
        );
    }
    for (const e of signals)
      if (e.owner === a.key && Object.hasOwn(seats, e.action))
        add(
          "Hunter",
          "Claims",
          e.event + "-" + e.action + "-" + e.id,
          e.at,
          seats[e.action],
          "Participation recorded · " + e.id,
          ["claim", "withdraw", "accept"].includes(e.action)
            ? "claims"
            : "queues",
        );
    const owners = new Map(
      receipts
        .filter((r) => r.state === "confirmed")
        .map((r) => [r.id, r.owner]),
    );
    for (const repo of g.repositories) {
      const manages = permissions.some(
        (p) => p.id === repo.id && p.name === repo.name && p.owner === a.key,
      );
      for (const i of repo.issues) {
        const proposal = i.proposal;
        const independent =
          manages &&
          !sponsorConflict(
            a.key,
            i.source.id,
            owners.get(i.source.id),
            proposal?.by,
          );
        if (proposal && /^proposal-\d+$/.test(proposal.id)) {
          if (independent && proposal.by !== a.key)
            add(
              "Maintainer",
              "Governance",
              proposal.id,
              proposal.at,
              "Consent requested",
              repo.name,
              "consent",
            );
          if (proposal.by === a.key && a.grants.includes("proposal")) {
            add(
              "Funder",
              "Marketplace",
              proposal.id,
              proposal.at,
              "Proposal submitted",
              repo.name,
              "consent",
            );
            for (const d of g.decisions)
              if (d.target === proposal.id && d.repository === repo.id)
                add(
                  "Funder",
                  "Governance",
                  d.id,
                  d.at,
                  "Consent · " + d.kind,
                  repo.name,
                  "consent",
                );
          }
        }
        for (const p of i.participants) {
          if (!p.subject) continue;
          for (const [n, t] of p.attempts.entries()) {
            if (independent && p.subject !== a.id)
              add(
                "Maintainer",
                "Reviews",
                "review-" + t.id,
                t.at,
                n
                  ? "Revision ready for review"
                  : "Contribution ready for review",
                repo.name,
                "reviews",
              );
            if (p.subject !== a.id) continue;
            add(
              "Hunter",
              "Reviews",
              t.id,
              t.at,
              n ? "Revision submitted" : "Contribution submitted",
              repo.name + " · verification " + t.checks.result,
              "submissions/" + t.id,
            );
            for (const d of g.decisions)
              if (
                d.claim === p.claim &&
                d.target === t.id &&
                d.repository === repo.id &&
                d.revision === t.revisionId
              )
                add(
                  "Hunter",
                  "Reviews",
                  d.id,
                  d.at,
                  d.kind === "Accepted" ? "Technical acceptance" : d.kind,
                  repo.name +
                    " · review decision only. Winner and settlement are separate.",
                  "submissions/" + t.id,
                );
          }
        }
      }
    }
  });
  const at = allocationTime(db, a, dev);
  if (at !== undefined && at <= wall)
    add(
      a.profile.active === "Hunter" ? "Hunter" : "Funder",
      "Funding",
      "SET-901",
      at,
      "Settlement authorized",
      "SET-901 · $100.00 USD simulated allocation. Payout not initiated. Excluded from earnings.",
      "settlements",
    );
  if (a.profile.roles.includes("Learner")) {
    const state = replay(a.id, db.getItem(learningKey(a.id)));
    const passed = new Set(
      state.attempts.filter((x) => x.result?.pass).map((x) => x.ref),
    );
    for (const e of state.entries) {
      if (e.version !== edition) continue;
      const { type } = e.action;
      if (type === "enroll" || type === "complete" || type === "grade")
        add(
          "Learner",
          "Learning",
          e.ref,
          e.at,
          {
            enroll: "Path enrollment",
            complete: "Lesson completed",
            grade: "Assessment completed",
          }[type],
          "Private learning history · local simulation",
          type === "grade" ? "results/" + e.action.id : "progress",
        );
      if (type === "start" || type === "submit")
        add(
          "Learner",
          "Practice",
          e.ref,
          e.at,
          type === "start" ? "Practice started" : "Practice submitted",
          "Unpaid practice · no professional certification",
          "practice",
        );
      if (type === "grade" && passed.has(e.action.id))
        add(
          "Learner",
          "Achievements",
          e.ref,
          e.at,
          "Assessment passed",
          "Local learning milestone · no reputation change",
          "achievements",
        );
    }
  }
  if (a.profile.active === "Hunter") {
    for (const x of createCompany(db, s, dev).inbox())
      for (const e of x.history) {
        if (e.kind === "Send" || e.kind === "Withdrawn")
          add(
            "Hunter",
            "Recruitment",
            e.id,
            e.at,
            e.kind === "Send" ? "Interest received" : "Interest withdrawn",
            x.organization + " · simulated introduction",
            "interests",
          );
      }
  }
  if (a.profile.active === "Company") {
    let board;
    try {
      board = createCompany(db, s, dev).read();
    } catch {
      // Lack of an authorized company context does not invalidate personal updates.
      return ordered(items);
    }
    for (const e of board.events) {
      if (e.by === "Developer")
        add(
          "Company",
          "Recruitment",
          e.id,
          e.at,
          "Interest · " + e.kind,
          board.label + " · developer response",
          "interests",
        );
      else if (
        e.kind === "Profile" ||
        e.kind === "Archive" ||
        e.kind === "Create"
      )
        add(
          "Company",
          "Organization",
          e.id,
          e.at,
          "Organization · " + e.kind,
          board.label,
          "activity",
        );
    }
  }
  return ordered(items);
}
export function createNotifications(
  db: Store,
  s: IdentityService,
  dev: boolean,
  clock = Date.now,
): NotificationService {
  const guard = accountGuard(db, s),
    owner = guard().id,
    key = noticeKey(owner);
  let stamp: string | null | undefined,
    eligible: string[] = [];
  function load() {
    const a = guard(),
      raw = db.getItem(key),
      state = parse(raw, owner);
    const items = events(db, s, a, dev)
      .filter((x) => !state.preferences.muted.includes(x.category))
      .map((x) => ({ ...x, ...state.flags[x.id] }));
    guard();
    return { raw, state, items };
  }
  function snapshot({ raw, state, items }: ReturnType<typeof load>): Snapshot {
    stamp = raw;
    eligible = items.map((x) => x.id);
    return {
      items,
      preferences: state.preferences,
      unread: items.filter((x) => !x.archived && !x.readAt).length,
    };
  }
  function read() {
    return snapshot(load());
  }
  function apply(input: Action) {
    const action: Action = JSON.parse(JSON.stringify(input));
    const { state, raw, items } = load();
    if (stamp !== raw) fail();
    const now = timestamp(clock());
    if (action.kind === "Preferences")
      state.preferences = validate(action.value);
    else if (action.kind === "Read all") {
      if (
        action.confirmed !== true ||
        JSON.stringify(eligible) !== JSON.stringify(items.map((x) => x.id))
      )
        fail();
      for (const item of items)
        if (!item.archived && !item.readAt)
          state.flags[item.id] = { readAt: now, archived: false };
    } else {
      const x = items.find((x) => x.id === action.id);
      if (
        !x ||
        !eligible.includes(x.id) ||
        !["Read", "Unread", "Restore", "Archive"].includes(action.kind)
      )
        fail();
      state.flags[x.id] = {
        readAt:
          action.kind === "Read"
            ? (x.readAt ?? now)
            : action.kind === "Unread"
              ? null
              : x.readAt,
        archived:
          action.kind === "Archive" ||
          (action.kind !== "Restore" && x.archived),
      };
    }
    const json = JSON.stringify(state);
    parse(json, owner);
    guard();
    if (db.getItem(key) !== raw) fail();
    db.setItem(key, json);
    if (db.getItem(key) !== json) fail();
    guard();
    if (action.kind === "Preferences") return read();
    return snapshot({
      state,
      raw: json,
      items: items.map((x) => ({ ...x, ...state.flags[x.id] })),
    });
  }
  return {
    read,
    apply,
    destination(id) {
      return load().items.find((x) => x.id === id)?.target ?? null;
    },
  };
}
