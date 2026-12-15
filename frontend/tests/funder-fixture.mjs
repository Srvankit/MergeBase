import { fixture } from "./hunter-fixture.mjs";
import { createFunder } from "../src/services/providers/mock-funder.ts";
import { roleInfo } from "../src/features/identity/model.ts";
import { blank, sampleSpec } from "../src/features/workflows/policy.ts";
export function sponsor(key = "ada") {
  const f = fixture(key),
    { s, w, db } = f;
  const load = () => createFunder(s, w, db);
  function enter(k) {
    f.enter(k);
    const p = s.current().account.profile;
    const answers = { ...p.answers };
    for (const [q, options] of Object.entries(roleInfo.Funder.questions))
      answers["Funder." + q] = options[0];
    s.save({ ...p, answers, roles: [...p.roles, "Funder"], active: "Funder" });
    return load();
  }
  const service = enter(key);
  function draft(id = "sample", issue = "discover-1") {
    const source = w.sources().find((x) => x.id === issue);
    return {
      ...blank(id),
      ...sampleSpec(w.catalog()[0]),
      title: "Preserve retry metadata in clients",
      issue,
      tech: source.tech,
      language: source.language,
      reward: "100",
    };
  }
  return { ...f, enter, load, service, draft };
}
