import { createIdentity } from "../src/services/providers/mock-identity.ts";
import { createWorkflows } from "../src/services/providers/mock-workflows.ts";
import { createHunter } from "../src/services/providers/mock-hunter.ts";
import { createLibrary } from "../src/features/marketplace/library.ts";
import { roleInfo } from "../src/features/identity/model.ts";
import { fixtureReference } from "../src/features/hunter/verification.ts";
export function fixture(key = "ada", development = true) {
  const records = new Map();
  const db = {
    getItem: (k) => records.get(k) ?? null,
    setItem: (k, v) => records.set(k, v),
    removeItem: (k) => records.delete(k),
  };
  const s = createIdentity(db, development);
  function enter(k) {
    s.start(k);
    const roles = ["Hunter", "Learner"];
    const answers = {};
    for (const role of roles)
      for (const [q, values] of Object.entries(roleInfo[role].questions))
        answers[role + "." + q] = values[0];
    s.save({
      ...s.current().account.profile,
      skills: ["TypeScript", "Go"],
      interests: ["Testing"],
      roles,
      active: "Hunter",
      answers,
      objectives: ["Gain experience"],
      stage: "Review",
    });
    s.finish();
  }
  enter(key);
  const w = createWorkflows(db, development, undefined, s.scope),
    l = createLibrary(() => db, s);
  const load = () => createHunter(s, w, l, db);
  function act(id = "funded-2", action = "claim") {
    w.participate(id, s.scope().actor, action, 1);
  }
  function input(n = 701) {
    const p = load()
      .read()
      .work.find((x) => x.state === "active");
    return {
      claim: p.claim,
      version: 1,
      reference: fixtureReference(p.opportunity, p.claim, n),
      summary: "Reproduce and patch",
      tests: "Regression tests",
      docs: "Guide",
      previous: p.attempts.at(-1)?.id ?? null,
    };
  }
  return { db, records, s, w, l, enter, load, h: load(), act, input };
}
