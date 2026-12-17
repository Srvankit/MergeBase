import { subject } from "./profile-fixture.mjs";
import { createCompany } from "../src/services/providers/mock-company.ts";
import { createProfiles } from "../src/services/providers/mock-profile.ts";
import { createLearning } from "../src/services/providers/mock-learning.ts";
import { catalogue, questions } from "../src/features/learning/engine.ts";
import { roleInfo } from "../src/features/identity/model.ts";
export function team(full = false) {
  const f = subject(full),
    { db, s } = f;
  let at = Date.UTC(2026, 11, 16, 12);
  const api = () => createCompany(db, s, true, () => ++at);
  function publish(k, enabled = true) {
    f.hunter(k);
    if (full && k === "lin") {
      s.switchRole("Learner");
      const school = createLearning(db, s, true),
        path = catalogue.paths[0];
      school.read();
      school.apply({ type: "enroll", id: path.id }, 1);
      for (const lesson of path.units[0].lessons)
        school.apply({ type: "complete", id: lesson.id }, 1);
      const id = path.units[0].id,
        ref = school.apply({ type: "quiz", id }, 1).state.attempts.at(-1).ref;
      school.apply(
        {
          type: "grade",
          id: ref,
          answers: Object.fromEntries(
            questions(id).map((q, i) => [
              q.id,
              [[0], [1], [0, 3], [1], [1]][i].map((x) => q.options[x]),
            ]),
          ),
        },
        1,
      );
      s.switchRole("Hunter");
    }
    const service = createProfiles(db, s, true),
      p = service.owner().preferences;
    return service.save({
      ...p,
      visible: true,
      recruiters: enabled,
      headline: "Building accessible developer tools",
      publication: {
        ...p.publication,
        learning: k === "lin",
        skills: true,
        history: true,
        passport: k === "lin",
        interests: true,
      },
    });
  }
  function company(k = "studio") {
    s.start(k);
    const p = s.current().account.profile,
      answers = { ...p.answers };
    for (const [q, o] of Object.entries(roleInfo.Company.questions))
      answers["Company." + q] = o[0];
    s.save({
      ...p,
      company: "Sandbox",
      roles: [...new Set([...p.roles, "Company"])],
      answers,
      active: "Company",
    });
    return api();
  }
  publish("lin");
  publish("ada");
  const service = company();
  return { ...f, company, api, publish, service };
}
export const slug = "lin-demo",
  send = {
    kind: "Send",
    slug,
    title: "Infrastructure engineering",
    message: "Would you discuss a developer tooling project?",
    confirmed: true,
  };
