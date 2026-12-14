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
  type Seat,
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
const sources = inventory.filter((o): o is Source => o.kind !== "practice");
const sourceFor = (id: string) => sources.find((o) => o.id === id);
const fixtureConsent = (o: Source) =>
  o.kind === "funded"
    ? "Granted"
    : consents[(o.issue.number - 284) % consents.length]!;
type Event =
  | { type: "fund"; draft: Draft; outcome: Outcome; version: number }
  | { type: "request"; input: RequestInput }
  | { type: "seat"; id: string; actor: Actor; action: Action; version: number };
function reject(
  message: string,
  code: WorkflowError["code"] = "blocked",
): never {
  throw new WorkflowError(code, message);
}
export function createWorkflows(
  storage?: Pick<Storage, "getItem" | "setItem">,
  development = false,
  consent: WorkflowService["consent"] = fixtureConsent,
): WorkflowService {
  const receipts: Receipt[] = [];
  const events: Event[] = [];
  let items = inventory,
    drafts: Saved[] = [],
    seats: Seat[] = [];

  const released = new Map<string, number>(),
    clock = new Map<string, number>();
  const now = (id: string) => clock.get(id) ?? initial;
  const queue = (id: string) =>
    seats.filter(
      (s) => s.id === id && (s.state === "waiting" || s.state === "offered"),
    );
  const mine = (id: string, actor: Actor) =>
    seats.find(
      (s) =>
        s.id === id &&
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
  function eligibility(
    id: string,
    actor: Actor,
    scenario: Scenario = "normal",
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
    if (!development || !personas.includes(actor) || actor === "Unverified")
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
    const existing = mine(id, actor);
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
      seats.filter((s) => s.actor === actor && s.state === "active").length >=
        policy.limits[actor === "Lin" ? 1 : 0]!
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
  function seat(e: Extract<Event, { type: "seat" }>) {
    const { id, actor, action, version } = e;
    const o = funded(id),
      q = queue(id),
      current = mine(id, actor);
    if (
      !development ||
      !o ||
      !personas.includes(actor) ||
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
      head.until = Math.min(
        now(id) + policy.offerHours * hour,
        Date.parse(o.deadline),
      );
    } else if (action === "expire") {
      const head = q[0];
      if (!head || head.state !== "offered") reject("No offer to expire.");
      clock.set(id, head.until);
      head.state = "expired";
      if (now(id) >= Date.parse(o.deadline))
        for (const other of q) other.state = "expired";
    } else {
      const result = eligibility(id, actor);
      if (
        !action ||
        (result.action !== action &&
          !(action === "leave" && current?.state === "offered"))
      )
        reject(result.reason);
      if (action === "leave" || action === "withdraw") {
        if (!current) reject("No membership.");
        current.state = "released";
      } else if (action === "join")
        seats.push({ id, actor, state: "waiting", version: 0, until: 0 });
      else {
        if (version !== 1) reject("Acknowledge the current specification.");
        if (current && current.until <= now(id)) reject("Offer expired.");
        if (o.capacity !== null && o.participants >= o.capacity)
          reject("No free slot.");
        const active: Seat = {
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
  function apply(event: Event) {
    if (events.length >= policy.maxEvents)
      reject(
        "Demo history full. Export your notes before clearing site data.",
        "storage",
      );
    if (event.type === "seat") seat(event);
    else if (event.type === "fund") {
      const { draft: d, outcome, version } = event;
      if (
        !validShape(d) ||
        !outcomes.includes(outcome) ||
        version !== 1 ||
        receipts.some((r) => r.draft.id === d.id)
      )
        reject("Invalid or repeated funding attempt.");
      const error = Object.values(validate(d, 7))[0];
      if (error) reject(error, "invalid");
      const s = sourceFor(d.issue)!;
      const id =
        "funded-" +
        (1000 +
          Number(s.id.split("-")[1]) +
          (s.kind === "requested" ? 100 : 0));
      receipts.push({ draft: d, id, state: outcome, reference: "SIM-" + d.id });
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
  function persist() {
    if (!storage) return;
    try {
      const json = JSON.stringify({ events, drafts });
      if (json.length > policy.storageLimit)
        reject("Storage limit reached.", "storage");
      storage.setItem(storageKey, json);
    } catch {
      reject("Local storage unavailable. Free space and retry.", "storage");
    }
  }
  function commit(event: Event) {
    const before = items,
      oldSeats = structuredClone(seats),
      length = receipts.length,
      n = events.length,
      priorDrafts = drafts;
    const id = event.type === "seat" ? event.id : "",
      count = released.get(id) ?? 0,
      time = now(id);
    try {
      apply(structuredClone(event));
      if (event.type === "fund")
        drafts = drafts.filter((x) => x.draft.id !== event.draft.id);
      persist();
    } catch (error) {
      items = before;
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
    if (raw && raw.length <= policy.storageLimit) {
      const data = JSON.parse(raw);
      if (Array.isArray(data.events))
        for (const e of data.events.slice(0, policy.maxEvents)) {
          try {
            apply(e);
          } catch {
            /* Ignore invalid local events. */
          }
        }
      const seen = new Set<string>();
      if (Array.isArray(data.drafts))
        drafts = data.drafts
          .filter(
            (x: Saved) =>
              x &&
              validShape(x.draft) &&
              Number.isInteger(x.step) &&
              x.step >= 1 &&
              x.step <= 7 &&
              typeof x.saved === "string" &&
              Number.isFinite(Date.parse(x.saved)) &&
              !receipts.some((r) => r.draft.id === x.draft.id),
          )
          .filter(({ draft }: Saved) => {
            if (seen.has(draft.id)) return false;
            seen.add(draft.id);
            return true;
          })
          .slice(0, policy.maxDrafts);
    }
  } catch {
    /* Invalid or unavailable storage starts an empty simulation. */
  }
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
    catalog: () => items,
    sources: () => sources,
    consent,
    validate,
    eligibility,
    queue,
    specification: (o) =>
      receipts.find((r) => r.id === o.id && r.state === "confirmed")?.draft ??
      sampleSpec(o),
    drafts: () => drafts,
    save(draft, step) {
      if (
        !validShape(draft) ||
        !Number.isInteger(step) ||
        step < 1 ||
        receipts.some((r) => r.draft.id === draft.id)
      )
        reject("Cannot save this draft.", "invalid");
      const saved = {
        draft: structuredClone(draft),
        step: Math.min(7, step),
        saved: new Date().toISOString(),
      };
      const next = [saved, ...drafts.filter((d) => d.draft.id !== draft.id)];
      if (next.length > policy.maxDrafts)
        reject("Draft limit reached. Delete a draft first.", "storage");
      setDrafts(next);
      return saved;
    },
    remove(id) {
      setDrafts(drafts.filter((x) => x.draft.id !== id));
    },
    receipt: (id) => receipts.find((r) => r.draft.id === id),
    fund(draft, version, outcome) {
      if (version !== 1) reject("Acknowledge the current specification.");
      const previous = receipts.find((r) => r.draft.id === draft.id);
      if (previous) {
        if (JSON.stringify(previous.draft) !== JSON.stringify(draft))
          reject(
            "This reference belongs to a different specification.",
            "duplicate",
          );
        return previous;
      }
      commit({ type: "fund", draft, version, outcome });
      return receipts.at(-1)!;
    },
    request(input) {
      commit({ type: "request", input });
      return items[0]!.id;
    },
    participate(id, actor, action, version, scenario = "normal") {
      if (scenario !== "normal") reject("Opportunity unavailable.");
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
          seats.findLast((s) => s.id === o.id && s.actor === actor)?.state ??
          "none",
        funding: o.funding,
        submission: "none",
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
);
