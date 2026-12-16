import { identity } from "./mock-identity.ts";
import { workflows, storageKey } from "./mock-workflows.ts";
import type { IdentityService } from "../contracts/identity";
import type { WorkflowService } from "../contracts/workflows";
import {
  categories,
  type FunderService,
  type Project,
  type Preview,
} from "../contracts/funder.ts";
import { examples } from "../../mocks/funder.ts";
import { asOf } from "../../mocks/marketplace.ts";
import { blank, quote, usd } from "../../features/workflows/policy.ts";
import { periods } from "../../features/hunter/analytics.ts";
import { cancelable, reject } from "../../features/funder/finance.ts";

type Store = Pick<Storage, "getItem" | "setItem">;
export function createFunder(
  session: IdentityService,
  service: WorkflowService,
  store: Store,
): FunderService {
  const current = session.capture();
  function account() {
    const s = session.current();
    if (
      !current() ||
      s.state !== "active" ||
      s.account.profile.active !== "Funder" ||
      !s.account.grants.includes("workspace") ||
      !s.account.grants.includes("proposal")
    )
      reject("Active Funder workspace required. Sign in again.");
    return s.account;
  }
  const key = () => "mergebase.funder.v1." + account().key;
  let previous: string | null | undefined, workflow: string | null | undefined;
  function settings() {
    const raw = store.getItem(key());
    let period = 30;
    let previews: Preview[] = [];
    if (raw && raw.length < 64000)
      try {
        const value = JSON.parse(raw);
        if (periods.includes(value.period)) period = value.period;
        if (Array.isArray(value.previews))
          previews = value.previews
            .filter(
              (r: Preview) =>
                r &&
                typeof r.project === "string" &&
                categories.includes(r.category),
            )
            .slice(0, 300)
            .map(({ project, category }: Preview) => ({ project, category }));
      } catch {
        /* malformed dashboard preferences do not affect workflow data */
      }
    return { period, previews, raw };
  }
  function check() {
    account();
    if (
      previous === undefined ||
      previous !== store.getItem(key()) ||
      workflow !== store.getItem(storageKey)
    )
      reject("Records changed. Reload before continuing.");
  }
  function write(period: number, previews: Preview[]) {
    check();
    const json = JSON.stringify({ period, previews });
    if (previews.length > 300) reject("Preview history is full.");
    try {
      store.setItem(key(), json);
      previous = json;
    } catch {
      reject("Local storage unavailable. Retry after freeing space.");
    }
  }
  return {
    read() {
      const a = account(),
        { receipts, sponsored } = service.portfolio(),
        today = Date.parse(asOf);
      const sources = service.sources(),
        projects: Project[] = [];
      for (const receipt of receipts) {
        const { draft: d, state, reference } = receipt;
        const source = sources.find((s) => s.id === d.issue);
        const live =
          state === "confirmed"
            ? sponsored.find((s) => s.opportunity.id === receipt.id)
            : undefined;
        const price = quote(d.reward);
        if (!source || !price) reject("Funding record unavailable");
        projects.push({
          id: live?.opportunity.id ?? "attempt-" + d.id,
          source,
          spec: d,
          state,
          at: receipt.respondedAt ?? null,
          consent: service.consent(source),
          receipt: reference,
          reward: usd(price.reward),
          live,
          people: live?.people ?? [],
        });
      }
      if (a.key === "ada") {
        for (const live of sponsored) {
          const o = live.opportunity;
          if (projects.some((p) => p.id === o.id)) continue;
          projects.push({
            id: o.id,
            source: o,
            spec: service.specification(o),
            at: Date.parse(o.created),
            consent: service.consent(o),
            state: "confirmed",
            receipt: "EX-" + o.id,
            live,
            people: live.people,
            reward: o.bounty.reward,
          });
        }
        projects.push(...examples());
      }
      for (const req of service.proposals()) {
        const d = req.draft,
          source = sources.find((s) => s.id === d.issue);
        if (
          source &&
          !receipts.some((r) => r.draft.id === d.id && r.state === "confirmed")
        )
          projects.push({
            id: req.id,
            at: req.at,
            reward: usd(quote(d.reward)!.reward),
            source,
            spec: d,
            consent: req.status,
            state: "Not initiated",
            people: [],
          });
      }
      const { raw, period, previews } = settings();
      previous = raw;
      workflow = store.getItem(storageKey);
      const drafts = service.drafts().map((d) => ({
        ...d,
        errors: Object.values(service.validate(d.draft, 7)),
      }));
      const requests = service.catalog().flatMap((source) => {
        if (source.kind !== "requested") return [];
        const orig = sources.find((s) => s.issue.id === source.issue.id);
        if (!orig) return [];
        const d = { ...blank("request"), issue: orig.id };
        return [
          {
            source,
            issue: orig.id,
            consent: service.consent(orig),
            blocked: service.validate(d, 1).issue,
          },
        ];
      });
      return {
        projects,
        drafts,
        requests,
        period,
        today,
        previews: previews.filter((r) =>
          projects.some((p) => p.id === r.project),
        ),
      };
    },
    period(days) {
      check();
      if (!periods.includes(days)) reject("Unknown period");
      write(days, settings().previews);
    },
    remove(id) {
      check();
      if (!service.drafts().some((s) => s.draft.id === id))
        reject("Draft unavailable");
      service.remove(id);
      workflow = store.getItem(storageKey);
    },
    preview(project, category, reason) {
      check();
      const { projects, previews, period } = this.read();
      const p = projects.find((p) => p.id === project);
      if (
        !p ||
        !categories.includes(category) ||
        typeof reason !== "string" ||
        !reason.trim() ||
        reason.length > 500 ||
        !p.receipt ||
        (category === "Cancellation" && !cancelable(p)) ||
        (category === "Settlement" && !p.settlement)
      )
        reject("Select an eligible record and describe the reason.");
      if (
        previews.some((r) => r.project === project && r.category === category)
      )
        reject("Preview already saved.");
      write(period, [...previews, { project, category }]);
    },
  };
}
export const funderService = () =>
  createFunder(identity, workflows, localStorage);
