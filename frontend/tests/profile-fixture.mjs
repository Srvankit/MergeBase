import { setup, command } from "./maintainer-fixture.mjs";
import { createProfiles } from "../src/services/providers/mock-profile.ts";
import { createWorkflows } from "../src/services/providers/mock-workflows.ts";
export function subject(accepted = true) {
  const f = setup();
  let governance;
  if (accepted) {
    const a = f.revise(),
      t = f.read().reviews.find((r) => r.p.claim === a.claim);
    f.w.decide(command(t.a.id, "Accepted", t.i.repo));
    createWorkflows(f.db, true, undefined, undefined, (g) => (governance = g));
  }
  f.hunter();
  const service = createProfiles(f.db, f.s, true, () =>
    Date.parse("2026-12-16T12:00:00Z"),
  );
  function publish(options = {}) {
    const p = service.owner().preferences;
    return service.save({
      ...p,
      visible: true,
      headline: "Building accessible developer tools",
      bio: "Local biography",
      publication: {
        ...p.publication,
        skills: true,
        history: true,
        badges: true,
        passport: true,
        interests: true,
        ...options,
      },
    });
  }
  return { ...f, service, publish, governance };
}
