import type { MaintainerService } from "../contracts/maintainer";
import type { WorkflowService } from "../contracts/workflows";
import type { IdentityService } from "../contracts/identity";
import { WorkflowError } from "../contracts/workflows.ts";
import { identity } from "./mock-identity.ts";
import { workflows, storageKey } from "./mock-workflows.ts";
export function createMaintainer(
  session: IdentityService,
  w: WorkflowService,
  store: Pick<Storage, "getItem" | "setItem">,
): MaintainerService {
  const captured = session.capture();
  let seen: string | null | undefined;
  function key() {
    if (!captured() || !session.scope().maintainer)
      throw new WorkflowError(
        "blocked",
        "Maintainer session changed. Reopen your workspace.",
      );
    return "mergebase.maintainer.v1." + session.scope().owner;
  }
  return {
    read() {
      key();
      const data = w.governance();
      seen = store.getItem(storageKey);
      return data;
    },
    decide(input) {
      key();
      if (seen === undefined || seen !== store.getItem(storageKey))
        throw new WorkflowError(
          "blocked",
          "Workflow changed. Reload before reviewing.",
        );
      w.decide(input);
      seen = store.getItem(storageKey);
    },
    preference() {
      const value = store.getItem(key());
      return w.governance().repositories.find((r) => r.id === value)?.id ?? "";
    },
    select(id) {
      const k = key();
      if (id && !w.governance().repositories.some((r) => r.id === id))
        throw new WorkflowError("blocked", "Repository unavailable.");
      store.setItem(k, id);
    },
  };
}
export const maintainerService = () =>
  createMaintainer(identity, workflows, localStorage);
