import type {
  Governance,
  Decision,
  DecisionInput,
  ManagedIssue,
} from "../contracts/maintainer";
import {
  sponsoredCatalog,
  accountId,
  sponsorOf,
  repositoryId,
  portfolioOwner,
  participantKey,
} from "../../features/integration/references.ts";
import { permissions, proposals, reviews } from "../../mocks/maintainer.ts";
import { eligible } from "../../features/maintainer/policy.ts";
import type { Input, Participation } from "../contracts/hunter";
import {
  attempt,
  providerEvidence,
} from "../../features/hunter/verification.ts";
import { changed } from "../contracts/notifications.ts";
import { identity } from "./mock-identity.ts";
import type { Scope } from "../contracts/identity";
import { inventory, asOf } from "../../mocks/marketplace.ts";
import type { Id, UtcTimestamp } from "../../types/domain";
import type { Funded } from "../contracts/marketplace";
import {
  WorkflowError,
  consents,
  outcomes,
  personas,
  type WorkflowService,
  type Source,
  type Draft,
  type RequestInput,
  type Saved,
  type Receipt,
  type Action,
  type Actor,
  type Outcome,
  type Scenario,
  type Eligibility,
} from "../contracts/workflows.ts";
import {
  policy,
  quote,
  usd,
  sampleSpec,
  validateStep,
  validateRequest,
  validShape,
} from "../../features/workflows/policy.ts";
import { day } from "../../features/marketplace/presentation.ts";
export const storageKey = "mergebase.workflows.v1";
const hour = day / 24;
const initial = Date.parse(asOf);
export const due = (days: number) =>
  new Date(initial + days * day).toISOString() as UtcTimestamp;
// Preserve object identity for marketplace indexing without exposing mutable terms.
function immutable<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) immutable(child);
    Object.freeze(value);
  }
  return value;
}
const sources = inventory.filter((o): o is Source => o.kind !== "practice");
const sourceFor = (id: string) => sources.find((o) => o.id === id);
const fixtureConsent = (o: Source) =>
  o.kind === "funded"
    ? "Granted"
    : consents[(o.issue.number - 284) % consents.length]!;
type Owner = Scope["owner"];
type Owned<T> = T & { owner?: Owner };
const owned = (entry: Owned<object>, owner: Owner) =>
  (entry.owner ?? "guest") === owner;
const validOwner = (entry: Owned<object>) =>
  entry.owner === undefined ||
  ["guest", "ada", "lin", "studio"].includes(entry.owner);
type Event =
  | { type: "propose"; draft: Draft }
  | { type: "decision"; input: DecisionInput }
  | {
      type: "submit";
      input: Input;
      evidence?: ReturnType<typeof providerEvidence>;
    }
  | {
      type: "fund";
      respondedAt?: number;
      draft: Draft;
      outcome: Outcome;
      version: number;
    }
  | { type: "request"; input: RequestInput }
  | { type: "seat"; id: string; actor: Actor; action: Action; version: number };
function reject(
  message: string,
  code: WorkflowError["code"] = "blocked",
): never {
  throw new WorkflowError(code, message);
}
export function sponsorConflict(
  who: Owner | null,
  listing: string,
  receiptOwner?: Owner,
  proposer?: string,
) {
  return receiptOwner === who || sponsorOf(listing) === who || proposer === who;
}
export function createWorkflows(
  storage?: Pick<Storage, "getItem" | "setItem">,
  development = false,
  baseline: WorkflowService["consent"] = fixtureConsent,
  context?: () => Scope,
  inspect?: (
    data: Governance,
    funding: Owned<Receipt>[],
    signals: import("../contracts/notifications").SeatSignal[],
  ) => void,
): WorkflowService {
  const owner = () => context?.().owner ?? "guest";
  const checkWrite = () => {
    if (context && !context().write)
      reject("Complete onboarding or sign out to use the guest sandbox.");
  };
  const signals: import("../contracts/notifications").SeatSignal[] = [];
  const receipts: Owned<Receipt>[] = [];
  const events: Owned<Event>[] = [];
  let items = inventory,
    drafts: Owned<Saved>[] = [],
    seats: Owned<Participation>[] = [];

  const released = new Map<string, number>(),
    clock = new Map<string, number>();
  const now = (id: string) => clock.get(id) ?? initial;
  const queue = (id: string) =>
    seats.filter(
      (s) => s.id === id && (s.state === "waiting" || s.state === "offered"),
    );
  const mine = (id: string, actor: Actor, who: Owner) =>
    seats.find(
      (s) =>
        s.id === id &&
        owned(s, who) &&
        s.actor === actor &&
        ["waiting", "active", "offered"].includes(s.state),
    );
  function funded(id: string) {
    const o = items.find((x) => x.id === id);
    return o?.kind === "funded" ? o : undefined;
  }
  function project(id: string) {
    items = items.map((o) => {
      if (o.id !== id || o.kind !== "funded") return o;
      const base = inventory.find((i) => i.id === id);
      const participants =
        (base?.kind === "funded" ? base.participants : 0) -
        (released.get(id) ?? 0) +
        seats.filter((s) => s.id === id && s.state === "active").length;
      const capacity = o.capacity;
      const simulatedAt = new Date(now(id)).toISOString() as UtcTimestamp;
      if (now(id) >= Date.parse(o.deadline))
        return {
          ...o,
          participants,
          simulatedAt,
          bounty: { ...o.bounty, state: "expired" },
          availability: "Expired",
        };
      return {
        ...o,
        participants,
        simulatedAt,
        availability:
          queue(id).length || participants === capacity
            ? "Queue"
            : capacity !== null && capacity > 1 && capacity - participants === 1
              ? "Limited"
              : "Available",
      };
    });
  }
  // Guard new commands only. Replaying existing evidence must preserve review rights.
  function selfFunded(id: string) {
    const who = owner();
    return (
      who !== "guest" &&
      receipts.some(
        (r) => owned(r, who) && r.id === id && r.state === "confirmed",
      )
    );
  }
  function eligibility(
    id: string,
    actor: Actor,
    scenario: Scenario = "normal",
    who: Owner = owner(),
  ): Eligibility {
    const o = funded(id);
    if (
      !o ||
      o.bounty.state !== "active" ||
      o.funding !== "confirmed" ||
      o.consent !== "Verified" ||
      consent(o) !== "Granted" ||
      Date.parse(o.deadline) <= now(id) ||
      scenario !== "normal"
    )
      return {
        code: "unavailable",
        reason:
          "Participation unavailable. Existing eligible submissions retain review rights.",
      };
    if (
      !development ||
      !personas.includes(actor) ||
      (who !== "guest" && participantKey(actor) !== who) ||
      actor === "Unverified"
    )
      return {
        code: "verification",
        reason:
          "A verified participant is required. Identity simulation is development only.",
      };
    if (actor === "Restricted")
      return {
        code: "restricted",
        reason: "This sample account cannot participate.",
      };
    const existing = mine(id, actor, who);
    if (existing?.state === "active")
      return {
        code: "participating",
        reason: "Already participating · accepted v" + existing.version,
        action: "withdraw",
      };
    if (existing?.state === "waiting")
      return {
        code: "waiting",
        reason:
          "Queue position " +
          (queue(id).indexOf(existing) + 1) +
          " · no slot consumed",
        action: "leave",
      };
    if (
      actor === "At limit" ||
      seats.filter(
        (s) => owned(s, who) && s.actor === actor && s.state === "active",
      ).length >= policy.limits[actor === "Lin" ? 1 : 0]!
    )
      return {
        code: "limit",
        reason: "Active claim limit reached. Withdraw an active claim first.",
        action: existing ? "leave" : undefined,
      };
    if (existing?.state === "offered")
      return {
        code: "offer",
        reason: "Offer expires " + new Date(existing.until).toISOString(),
        action: "accept",
      };
    if (
      o.capacity !== null &&
      (o.participants >= o.capacity || queue(id).length)
    )
      return {
        code: "queue",
        reason: "Direct claims closed. Join the waiting queue.",
        action: "join",
      };
    return {
      code: "available",
      reason: "Eligible after reviewing specification v1.",
      action: "claim",
    };
  }
  function seat(e: Owned<Extract<Event, { type: "seat" }>>) {
    const { id, actor, action, version, owner: who = "guest" } = e;
    const o = funded(id),
      q = queue(id),
      current = mine(id, actor, who);
    if (
      !development ||
      !o ||
      !personas.includes(actor) ||
      (who !== "guest" && participantKey(actor) !== who) ||
      now(id) >= Date.parse(o.deadline)
    )
      reject("Opportunity unavailable.");
    if (action === "offer") {
      const head = q[0];
      if (!head || head.state !== "waiting" || o.capacity === null)
        reject("No waiting participant.");
      if (o.participants >= o.capacity) {
        const base = inventory.find((x) => x.id === id);
        if (
          base?.kind !== "funded" ||
          base.participants <= (released.get(id) ?? 0)
        )
          reject("A participant must withdraw first.");
        released.set(id, (released.get(id) ?? 0) + 1);
      }
      head.state = "offered";
      head.offered = now(id);
      head.until = Math.min(
        now(id) + policy.offerHours * hour,
        Date.parse(o.deadline),
      );
    } else if (action === "expire") {
      const head = q[0];
      if (!head || head.state !== "offered") reject("No offer to expire.");
      clock.set(id, head.until);
      head.state = "expired";
      head.ended = now(id);
      if (now(id) >= Date.parse(o.deadline))
        for (const other of q) {
          other.state = "expired";
          other.ended = now(id);
        }
    } else {
      const result = eligibility(id, actor, "normal", who);
      if (
        !action ||
        (result.action !== action &&
          !(action === "leave" && current?.state === "offered"))
      )
        reject(result.reason);
      if (action === "leave" || action === "withdraw") {
        if (!current) reject("No membership.");
        current.state = "released";
        current.ended = now(id);
      } else if (action === "join")
        seats.push({
          id,
          actor,
          owner: who,
          state: "waiting",
          claim: "c" + (events.length + 1),
          entered: now(id),
          attempts: [],
          version: 0,
          until: 0,
        });
      else {
        if (version !== 1) reject("Acknowledge the current specification.");
        if (current && current.until <= now(id)) reject("Offer expired.");
        if (o.capacity !== null && o.participants >= o.capacity)
          reject("No free slot.");
        const active: Owned<Participation> = {
          claim: current?.claim ?? "c" + (events.length + 1),
          entered: current?.entered ?? now(id),
          claimed: now(id),
          attempts: [],
          owner: who,
          id,
          actor,
          state: "active",
          version,
          until: now(id) + day * policy.idleDays,
        };
        if (current) Object.assign(current, active);
        else seats.push(active);
      }
    }
    project(id);
  }
  const requests = proposals();
  let samples = reviews();
  const decisions: Decision[] = [];
  function proposal(o: Source) {
    return requests.find(
      (p) => sourceFor(p.draft.issue)?.issue.id === o.issue.id,
    );
  }
  const consent: WorkflowService["consent"] = (o) => {
    if (o.kind === "funded") return baseline(o);
    const p = proposal(o);
    return p?.status ?? baseline(o);
  };
  function snapshot(who: Owner | null): Governance {
    const directory = who
      ? permissions.filter((r) => r.owner === who)
      : [
          ...new Map(
            items.flatMap((o) =>
              o.kind === "practice"
                ? []
                : [
                    [
                      o.repo.fullName,
                      {
                        name: o.repo.fullName,
                        id: repositoryId(o.repo.fullName, permissions),
                      },
                    ] as const,
                  ],
            ),
          ).values(),
        ];
    const repositories = directory.map(({ id, name }) => ({
      id,
      name,
      issues: items.flatMap((source): ManagedIssue[] => {
        if (source.kind === "practice" || source.repo.fullName !== name)
          return [];
        const funded = source.kind === "funded";
        const request = proposal(source);
        const receipt = receipts.find(
          (r) => r.id === source.id && r.state === "confirmed",
        );
        const participants = funded
          ? [...seats, ...samples]
              .filter((s) => s.id === source.id)
              .map((s) => ({
                claim: s.claim,
                ...(who === null && s.owner && s.owner !== "guest"
                  ? { subject: accountId(s.owner) }
                  : {}),
                version: s.version,
                entered: s.entered,
                state: s.state,
                attempts: s.attempts,
                author: s.owner === "guest" ? "Guest participant" : s.actor,
                conflict: s.owner === who || s.owner === "guest",
              }))
          : [];
        const spec = funded ? sampleSpec(source) : undefined;
        if (spec && receipt)
          for (const k of Object.keys(spec))
            Object.assign(spec, {
              [k]: receipt.draft[k as keyof typeof spec],
            });
        return [
          {
            source,
            spec,
            approval: consent(source),
            proposal:
              !funded && request?.draft.issue === source.id
                ? request
                : undefined,
            participants,
            queue: funded ? queue(source.id).length : 0,
            now: now(source.id),
            conflict: sponsorConflict(
              who,
              source.id,
              receipt?.owner,
              request?.by,
            ),
          },
        ];
      }),
    }));
    return {
      today: Math.max(
        initial,
        ...repositories.flatMap((r) => r.issues.map((i) => i.now)),
      ),
      readonly: !development,
      repositories,
      decisions: decisions.filter((d) =>
        repositories.some((r) => r.id === d.repository),
      ),
    };
  }
  function record(input: DecisionInput, who: Owner) {
    const { target, repository, kind, summary, findings } = input;
    const repo = snapshot(who).repositories.find((r) => r.id === repository);
    if (
      !repo ||
      typeof target !== "string" ||
      !target ||
      Object.keys(input).some(
        (k) =>
          ![
            "target",
            "repository",
            "version",
            "kind",
            "summary",
            "findings",
            "confirmed",
            "compliant",
          ].includes(k),
      ) ||
      input.version !== 1 ||
      input.confirmed !== true ||
      typeof summary !== "string" ||
      !summary.trim() ||
      summary.length > 500 ||
      typeof findings !== "string" ||
      findings.length > 800 ||
      typeof input.compliant !== "boolean"
    )
      reject("Review scope or confirmation invalid.");
    const i = repo.issues.find(
      (i) =>
        i.proposal?.id === target ||
        i.participants.some((p) => p.attempts.at(-1)?.id === target),
    );
    if (!i || i.conflict)
      reject("Independent review required or stale record.");
    let revision: string | undefined;
    if (i.proposal) {
      const p = i.proposal;
      if (kind === "Revoked") {
        if (
          p.status !== "Granted" ||
          receipts.some(
            (r) => r.draft.issue === p.draft.issue && r.state !== "failed",
          )
        )
          reject("Existing obligations require independent resolution.");
      } else if (
        p.status !== "Pending" ||
        (kind !== "Granted" && kind !== "Denied")
      )
        reject("Consent has changed.");
      p.status = kind;
    } else {
      const p = i.participants.find((s) => s.attempts.at(-1)?.id === target);
      const a = p?.attempts.at(-1);
      if (
        !p ||
        !a ||
        p.conflict ||
        p.state !== "active" ||
        p.version !== 1 ||
        a.version !== 1 ||
        a.review !== "Pending" ||
        !findings.trim() ||
        i.approval !== "Granted"
      )
        reject("Review unavailable for this attempt.");
      if (kind === "Accepted") {
        if (!input.compliant || !eligible(i, p, a))
          reject("Verification, merge and compliance required.");
        a.state = "accepted";
      } else if (kind === "Rejected") a.state = "rejected";
      else if (kind !== "Changes requested") reject("Invalid review.");
      a.decision = {
        reviewer: who,
        at: i.now,
        id: "decision-" + (events.length + 1),
      };
      a.review = kind;
      a.feedback = summary + " · " + findings;
      revision = a.revisionId;
    }
    decisions.push({
      id: "decision-" + (events.length + 1),
      actor: who,
      issue: i.source.issue.id,
      listing: i.source.id,
      at: i.now,
      revision,
      claim: i.participants.find((s) => s.attempts.at(-1)?.id === target)
        ?.claim,
      target,
      repository,
      kind,
      summary,
      findings,
      confirmed: true,
      compliant: input.compliant,
      version: 1,
    });
  }
  function validate(d: Draft, step: number) {
    const source = sourceFor(d.issue);
    const duplicate = items.some(
      (o) =>
        o.kind === "funded" &&
        o.bounty.issueId === source?.issue.id &&
        o.bounty.state === "active",
    );
    const errors: Record<string, string> = {};
    for (const n of step >= 7 ? [1, 2, 3, 4, 5, 6] : [step])
      Object.assign(
        errors,
        validateStep(d, n, source, duplicate, source && consent(source)),
      );
    if (
      (step === 1 || step >= 7) &&
      receipts.some(
        (r) =>
          r.draft.issue === d.issue &&
          (r.state === "pending" || r.state === "unknown"),
      )
    )
      errors.issue =
        "Funding is unresolved for this issue. Await provider review.";
    return errors;
  }
  function apply(event: Owned<Event>, fresh = false) {
    if (!validOwner(event)) reject("Invalid demo scope.");
    if (events.length >= policy.maxEvents)
      reject(
        "Demo history full. Export your notes before clearing site data.",
        "storage",
      );
    if (event.type === "propose") {
      const d = event.draft,
        source = sourceFor(d.issue);
      if (
        !event.owner ||
        event.owner === "guest" ||
        !source ||
        source.kind === "funded" ||
        !validShape(d) ||
        requests.some((p) => p.draft.id === d.id) ||
        receipts.some((r) => r.draft.id === d.id) ||
        proposal(source) ||
        !["Required", "Pending"].includes(baseline(source)) ||
        [1, 2, 3, 4, 5].some((n) => Object.keys(validate(d, n)).length)
      )
        reject("A complete eligible proposal is required.");
      requests.push({
        id: "proposal-" + (events.length + 1),
        by: event.owner,
        draft: d,
        at: initial,
        status: "Pending",
      });
    } else if (event.type === "decision")
      record(event.input, event.owner ?? "guest");
    else if (event.type === "seat") seat(event);
    else if (event.type === "submit") {
      const p = seats.find(
        (x) => x.claim === event.input.claim && x.owner === event.owner,
      );
      const o = p && funded(p.id);
      if (
        !development ||
        !p ||
        !o ||
        !event.owner ||
        participantKey(p.actor) !== event.owner ||
        consent(o) !== "Granted"
      )
        reject("Submission unavailable.");
      const a = attempt(o, p, event.input, now(p.id));
      if (a.merged && a.checks.result === "Successful") {
        // The 705 scenario delivers separate verification and merge events.
        const expected = providerEvidence(
          o,
          a,
          p.actor,
          now(p.id) + 60000,
          now(p.id) + 120000,
        );
        if (fresh) event.evidence = expected;
        if (JSON.stringify(event.evidence) === JSON.stringify(expected)) {
          a.checks.evidence = expected;
          clock.set(p.id, expected.mergedAt!);
          project(p.id);
        }
      }
      p.attempts.push(a);
    } else if (event.type === "fund") {
      const { draft: d, outcome, version } = event;
      if (
        (event.respondedAt !== undefined &&
          (!Number.isSafeInteger(event.respondedAt) ||
            event.respondedAt < 0 ||
            event.respondedAt > initial)) ||
        !validShape(d) ||
        !outcomes.includes(outcome) ||
        version !== 1 ||
        receipts.some((r) => r.draft.id === d.id)
      )
        reject("Invalid or repeated funding attempt.");
      const error = Object.values(validate(d, 7))[0];
      if (error) reject(error, "invalid");
      const s = sourceFor(d.issue)!;
      const approval = proposal(s);
      if (
        approval &&
        (approval.by !== event.owner ||
          JSON.stringify(approval.draft) !== JSON.stringify(d))
      )
        reject(
          "Consent is bound to the original owner and reviewed specification.",
        );
      const id =
        "funded-" +
        (1000 +
          Number(s.id.split("-")[1]) +
          (s.kind === "requested" ? 100 : 0));
      receipts.push({
        owner: event.owner,
        draft: d,
        id,
        state: outcome,
        reference: "SIM-" + d.id,
        respondedAt: event.respondedAt,
      });
      if (outcome === "confirmed") {
        const capacity =
          d.mode === "open-race"
            ? null
            : d.mode === "exclusive-assignment"
              ? 1
              : d.slots;
        const o: Funded = {
          ...s,
          kind: "funded",
          id,
          title: d.title,
          description: d.problem,
          tech: d.tech,
          difficulty: d.difficulty,
          created: asOf,
          updated: asOf,
          capacity,
          participants: 0,
          availability: "Available",
          funding: "confirmed",
          consent: "Verified",
          deadline: due(d.duration),
          bounty: {
            id: id as Id<"bounty">,
            mode: d.mode,
            state: "active",
            issueId: s.issue.id,
            reward: usd(quote(d.reward)!.reward),
          },
        };
        items = [o, ...items];
      }
    } else if (event.type === "request") {
      const r = event.input,
        s = sourceFor(r.issue);
      if (
        !s ||
        s.kind !== "discover" ||
        typeof r.reward !== "string" ||
        Object.keys(validateRequest(r)).length
      )
        reject(
          "Choose a discovered issue and complete the request.",
          "invalid",
        );
      if (
        items.some(
          (o) =>
            (o.kind === "requested" || o.kind === "funded") &&
            o.issue.id === s.issue.id,
        )
      )
        reject("This issue already has a request or bounty.", "duplicate");
      const id = "requested-" + (1000 + Number(s.id.split("-")[1]));
      items = [
        {
          ...s,
          id,
          kind: "requested",
          description: r.why + " · Impact: " + r.impact,
          amount: r.reward ? usd(quote(r.reward)!.reward) : undefined,
          status: "Open request",
          interest: 1,
          created: asOf,
          updated: asOf,
        },
        ...items,
      ];
    } else reject("Invalid event.");
    events.push(event);
  }
  // Refuse to overwrite a newer snapshot from another tab. This is only
  // a best-effort check, not a browser transaction.
  let lastRead: string | null = null;
  let damaged = false;
  function markDamage() {
    damaged = true;
    return false;
  }
  function persist() {
    if (!storage) return;
    if (damaged)
      reject(
        "Workflow history needs recovery. Original records preserved.",
        "storage",
      );
    try {
      const json = JSON.stringify({ events, drafts });
      if (json.length > policy.storageLimit)
        reject("Storage limit reached.", "storage");
      if ((storage.getItem(storageKey) ?? null) !== lastRead)
        reject(
          "Sandbox changed in another tab. Reload before saving.",
          "storage",
        );
      storage.setItem(storageKey, json);
      lastRead = json;
      changed();
    } catch (error) {
      if (error instanceof WorkflowError) throw error;
      reject("Local storage unavailable. Free space and retry.", "storage");
    }
  }
  function commit(event: Event) {
    checkWrite();
    const before = items,
      previousRequests = structuredClone(requests),
      previousSamples = structuredClone(samples),
      previousDecisions = decisions.length,
      oldSeats = structuredClone(seats),
      length = receipts.length,
      n = events.length,
      priorDrafts = drafts;
    const id =
        event.type === "seat"
          ? event.id
          : event.type === "submit"
            ? (seats.find((s) => s.claim === event.input.claim)?.id ?? "")
            : "",
      count = released.get(id) ?? 0,
      time = now(id);
    try {
      apply(structuredClone({ ...event, owner: owner() }), true);
      if (event.type === "fund")
        drafts = drafts.filter(
          (x) => !owned(x, owner()) || x.draft.id !== event.draft.id,
        );
      persist();
    } catch (error) {
      items = before;
      requests.splice(0, requests.length, ...previousRequests);
      samples = previousSamples;
      decisions.length = previousDecisions;
      seats = oldSeats;
      events.length = n;
      receipts.length = length;
      drafts = priorDrafts;
      released.set(id, count);
      clock.set(id, time);
      throw error;
    }
  }
  try {
    const raw = storage?.getItem(storageKey);
    lastRead = raw ?? null;
    if (raw != null) {
      if (!raw || raw.length > policy.storageLimit) throw Error();
      const data = JSON.parse(raw);
      if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data) ||
        ("version" in data && data.version !== 1) ||
        (!Array.isArray(data.events) && !Array.isArray(data.drafts))
      )
        throw Error();
      damaged =
        ("events" in data &&
          (!Array.isArray(data.events) ||
            data.events.length > policy.maxEvents)) ||
        ("drafts" in data &&
          (!Array.isArray(data.drafts) ||
            data.drafts.length > policy.maxDrafts));
      if (Array.isArray(data.events))
        for (const e of data.events.slice(0, policy.maxEvents)) {
          try {
            // Preserve legacy development seats across production draft writes.
            if (
              !development &&
              (e?.type === "seat" ||
                e?.type === "submit" ||
                (e?.type === "decision" &&
                  !e.input?.target?.startsWith("proposal-")))
            )
              events.push(e);
            else {
              const recipient =
                inspect &&
                e.type === "seat" &&
                ["offer", "expire"].includes(e.action)
                  ? queue(e.id)[0]?.owner
                  : e.owner;
              apply(e);
              if (inspect && e.type === "seat" && recipient)
                signals.push({
                  owner: recipient,
                  id: e.id,
                  action: e.action,
                  at: now(e.id),
                  event: "seat-" + events.length,
                });
            }
          } catch {
            // Keep the original log position for all later claim, decision and marker IDs.
            events.push(e);
            damaged = true;
          }
        }
      const seen = new Set<string>();
      if (Array.isArray(data.drafts))
        drafts = data.drafts
          .filter(
            (x: Saved) =>
              x &&
              (validOwner(x) || markDamage()) &&
              validShape(x.draft) &&
              Number.isInteger(x.step) &&
              x.step >= 1 &&
              x.step <= 7 &&
              typeof x.saved === "string" &&
              Number.isFinite(Date.parse(x.saved)) &&
              !receipts.some((r) => r.draft.id === x.draft.id),
          )
          .filter(({ draft }: Saved) => {
            if (seen.has(draft.id)) return markDamage();
            seen.add(draft.id);
            return true;
          })
          .slice(0, policy.maxDrafts);
    }
  } catch {
    damaged = true;
  }
  if (inspect)
    inspect(
      structuredClone(snapshot(null)),
      structuredClone(receipts),
      signals,
    );
  function setDrafts(next: Saved[]) {
    const old = drafts;
    drafts = next;
    try {
      persist();
    } catch (e) {
      drafts = old;
      throw e;
    }
  }
  return {
    needsRecovery: () => damaged,
    governance() {
      const s = context?.();
      if (!s?.maintainer || !s.write) reject("Active Maintainer required.");
      return structuredClone(snapshot(s.owner));
    },
    decide(input) {
      if (!development || !context?.().maintainer)
        reject("Development Maintainer required.");
      commit({ type: "decision", input });
    },
    propose(draft) {
      if (!development || !context?.().funder)
        reject("Development Funder required.");
      if (drafts.some((x) => x.draft.id === draft.id && !owned(x, owner())))
        reject("Draft unavailable.");
      commit({ type: "propose", draft });
    },
    proposals() {
      const s = context?.();
      if (!s?.funder || !s.write) reject("Active Funder required.");
      return structuredClone(requests.filter((p) => p.by === s.owner));
    },
    portfolio() {
      const scope = context?.();
      if (!scope?.funder || !scope.write || scope.owner === "guest")
        reject("Active Funder workspace required.");
      const mine = receipts.filter((r) => owned(r, scope.owner));
      const ids = new Set(
        mine.filter((r) => r.state === "confirmed").map((r) => r.id),
      );
      if (scope.owner === portfolioOwner)
        for (const id of sponsoredCatalog) ids.add(id);
      const sponsored = items
        .filter((o): o is Funded => o.kind === "funded" && ids.has(o.id))
        .map((opportunity) => {
          const people = [...seats, ...samples]
            .filter((s) => s.id === opportunity.id)
            .map((s, i) => ({
              label: "Participant " + (i + 1),
              state: s.state,
              entered: s.entered,
              version: s.version,
              attempts: s.attempts.map((a, j) => ({
                id: `${opportunity.id}-p${i + 1}-r${j + 1}`,
                at: a.at,
                state: a.state,
                review: a.review,
                merged: a.merged,
                verification: a.checks.result,
                revision: !!a.previous,
              })),
            }));
          return { opportunity, people, queue: queue(opportunity.id).length };
        });
      return structuredClone({
        receipts: mine.map(({ reference, id, draft, state, respondedAt }) => ({
          respondedAt,
          reference,
          id,
          draft,
          state,
        })),
        sponsored,
      });
    },
    memberships() {
      const scope = context?.();
      return structuredClone(
        seats
          .filter((p) => owned(p, owner()) && p.actor === scope?.actor)
          .map((p) => {
            const copy = { ...p };
            delete copy.owner;
            return copy;
          }),
      );
    },
    submit(input) {
      const scope = context?.();
      if (!scope?.hunter || !scope.participate)
        reject("Hunter access required.");
      const seat = seats.find(
        (p) => p.claim === input.claim && owned(p, scope.owner),
      );
      if (!seat || selfFunded(seat.id)) reject("Submission unavailable.");
      commit({ type: "submit", input });
      return seats.find((p) => p.claim === input.claim)!.attempts.at(-1)!.id;
    },
    catalog: () => immutable(items),
    sources: () => immutable(sources),
    consent,
    validate,
    eligibility(id, actor, scenario) {
      if (damaged)
        return {
          code: "unavailable",
          reason:
            "Workflow history needs recovery. Original records preserved.",
        };
      if (context && (!context().participate || actor !== context().actor))
        return {
          code: "verification",
          reason: development
            ? "This demonstration identity has no claim capability."
            : "A verified participant is required. Identity simulation is development only.",
        };
      const result = eligibility(id, actor, scenario);
      if (
        selfFunded(id) &&
        result.action !== "withdraw" &&
        result.action !== "leave"
      )
        return {
          code: "restricted",
          reason: "You cannot participate in a bounty you funded.",
        };
      return result;
    },
    queue: (id) =>
      queue(id).map((s, i) =>
        owned(s, owner())
          ? {
              id: s.id,
              actor: s.actor,
              state: s.state,
              until: s.until,
              version: s.version,
            }
          : {
              id,
              actor: "Participant " + (i + 1),
              state: s.state,
              until: 0,
              version: 0,
            },
      ),
    specification(o) {
      const draft = receipts.find(
        (r) => r.id === o.id && r.state === "confirmed",
      )?.draft;
      const publicSpec = sampleSpec(o);
      if (!draft) return publicSpec;
      // Never return the private draft identifier in a public specification.
      return Object.fromEntries(
        Object.keys(publicSpec).map((k) => [
          k,
          structuredClone(draft[k as keyof typeof publicSpec]),
        ]),
      ) as typeof publicSpec;
    },
    drafts: () => structuredClone(drafts.filter((x) => owned(x, owner()))),
    save(draft, step) {
      checkWrite();
      if (
        !validShape(draft) ||
        drafts.some((x) => x.draft.id === draft.id && !owned(x, owner())) ||
        !Number.isInteger(step) ||
        step < 1 ||
        receipts.some((r) => r.draft.id === draft.id)
      )
        reject("Cannot save this draft.", "invalid");
      const saved = {
        owner: owner(),
        draft: structuredClone(draft),
        step: Math.min(7, step),
        saved: new Date().toISOString(),
      };
      const next = [saved, ...drafts.filter((d) => d.draft.id !== draft.id)];
      if (next.length > policy.maxDrafts)
        reject("Draft limit reached. Delete a draft first.", "storage");
      setDrafts(next);
      return structuredClone(saved);
    },
    remove(id) {
      checkWrite();
      setDrafts(drafts.filter((x) => !owned(x, owner()) || x.draft.id !== id));
    },
    receipt: (id) =>
      structuredClone(
        receipts.find((r) => owned(r, owner()) && r.draft.id === id),
      ),
    fund(draft, version, outcome) {
      checkWrite();
      if (drafts.some((x) => x.draft.id === draft.id && !owned(x, owner())))
        reject("Unavailable draft.");
      if (version !== 1) reject("Acknowledge the current specification.");
      const previous = receipts.find((r) => r.draft.id === draft.id);
      if (previous) {
        if (!owned(previous, owner())) reject("Unavailable receipt.");
        if (JSON.stringify(previous.draft) !== JSON.stringify(draft))
          reject(
            "This reference belongs to a different specification.",
            "duplicate",
          );
        return structuredClone(previous);
      }
      commit({ type: "fund", draft, version, outcome, respondedAt: initial });
      return structuredClone(receipts.at(-1)!);
    },
    request(input) {
      commit({ type: "request", input });
      return items[0]!.id;
    },
    participate(id, actor, action, version, scenario = "normal") {
      if (context && (!context().participate || context().actor !== actor))
        reject("Invalid participant context.");
      if (scenario !== "normal") reject("Opportunity unavailable.");
      if (selfFunded(id) && action !== "withdraw" && action !== "leave")
        reject("You cannot participate in a bounty you funded.");
      commit({ type: "seat", id, actor, action, version });
    },
    lifecycle(o, actor, scenario) {
      return {
        approval: consent(o),
        bounty:
          scenario === "expired" || now(o.id) >= Date.parse(o.deadline)
            ? "expired"
            : scenario === "cancelled"
              ? "cancelled"
              : o.bounty.state,
        claim:
          seats.findLast(
            (s) =>
              owned(s, owner()) &&
              s.id === o.id &&
              s.actor === (context?.().actor ?? actor),
          )?.state ?? "none",
        funding: o.funding,
        submission:
          seats
            .findLast(
              (s) =>
                s.id === o.id &&
                owned(s, owner()) &&
                s.actor === (context?.().actor ?? actor),
            )
            ?.attempts.at(-1)?.state ?? "none",
        settlement: "none",
        refund: "none",
        dispute: scenario === "dispute" ? "open" : "none",
      };
    },
  };
}
const browserStore = {
  getItem: (key: string) => localStorage.getItem(key),
  setItem: (key: string, value: string) => localStorage.setItem(key, value),
};
export const workflows = createWorkflows(
  typeof window === "undefined" ? undefined : browserStore,
  process.env.NODE_ENV === "development",
  undefined,
  identity.scope,
);
