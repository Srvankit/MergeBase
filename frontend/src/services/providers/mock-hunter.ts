import type { IdentityService } from "../contracts/identity";
import type { LibraryService } from "../contracts/marketplace";
import type { WorkflowService } from "../contracts/workflows";
import type { HunterService, Work } from "../contracts/hunter";
import { identity } from "./mock-identity.ts";
import { workflows } from "./mock-workflows.ts";
import { localLibrary } from "../../features/marketplace/library.ts";
import { archiveOwner } from "../../features/integration/references.ts";
import { archive } from "../../mocks/hunter.ts";
import { asOf } from "../../mocks/marketplace.ts";
import {
  recommend,
  timeline,
  periods,
} from "../../features/hunter/analytics.ts";
import { verify, invalid } from "../../features/hunter/verification.ts";
export function createHunter(
  session: IdentityService,
  service: WorkflowService,
  library: LibraryService,
  storage: Pick<Storage, "getItem" | "setItem">,
): HunterService {
  const current = session.capture();
  function account() {
    const s = session.current();
    if (
      !current() ||
      s.state !== "active" ||
      s.account.profile.active !== "Hunter" ||
      !s.account.grants.includes("workspace")
    )
      invalid("Hunter session changed. Reload the workspace.");
    return s.account;
  }
  const key = () => "mergebase.hunter.period.v1." + account().key;
  function members(): Work[] {
    account();
    const catalog = service.catalog();
    return service.memberships().map((p) => {
      const o = catalog.find((x) => x.id === p.id);
      if (!o || o.kind !== "funded") invalid("Opportunity unavailable");
      return {
        ...p,
        now: Date.parse(o.simulatedAt ?? asOf),
        opportunity: o,
        spec: service.specification(o),
        position: service.queue(o.id).findIndex((x) => x.actor === p.actor) + 1,
        eligibility: service.eligibility(o.id, p.actor),
      };
    });
  }
  function member(claim: string) {
    const p = members().find((w) => w.claim === claim);
    if (!p || !session.scope().participate)
      invalid("Claim unavailable for this account.");
    return p;
  }
  function update(id?: string) {
    account();
    const l = library.read();
    if (
      !library.write(
        id
          ? { ...l, saved: l.saved.filter((x) => x !== id) }
          : { ...l, recent: [] },
      )
    )
      invalid("Unable to update local library.");
  }
  return {
    read() {
      const a = account(),
        catalog = service.catalog(),
        work = [...members(), ...(a.key === archiveOwner ? archive() : [])];
      const period = Number(storage.getItem(key()) ?? 30);
      return {
        catalog,
        work,
        library: library.read(),
        period: periods.includes(period) ? period : 30,
        events: timeline(work),
        today: Math.max(Date.parse(asOf), ...work.map((w) => w.now)),
        recommendations: recommend(catalog, a.profile, work),
      };
    },
    preview(input) {
      const p = member(input.claim);
      if (p.eligibility.action !== "withdraw")
        invalid("Participation unavailable");
      return verify(p.opportunity, p, input, p.now);
    },
    submit(input) {
      this.preview(input);
      return service.submit(input);
    },
    manage(claim, action, version) {
      const p = member(claim);
      if (
        !["withdraw", "leave", "accept"].includes(action) ||
        !(
          p.eligibility.action === action ||
          (action === "leave" && p.state === "offered")
        )
      )
        invalid("Action unavailable");
      service.participate(p.id, p.actor, action, version);
    },
    remove: update,
    clearRecent: () => update(),
    period(days) {
      if (!periods.includes(days)) invalid("Unknown period");
      storage.setItem(key(), String(days));
    },
  };
}
export const hunterService = () =>
  createHunter(identity, workflows, localLibrary, localStorage);
