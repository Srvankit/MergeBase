import { sponsor } from "./funder-fixture.mjs";
import { roleInfo } from "../src/features/identity/model.ts";
import { createMaintainer } from "../src/services/providers/mock-maintainer.ts";
import { projection } from "../src/features/maintainer/policy.ts";
export function setup(key = "ada") {
  const f = sponsor("studio"),
    { s, w, db } = f;
  function manage(k = "ada") {
    f.enter(k);
    const p = s.current().account.profile,
      answers = { ...p.answers };
    for (const [q, options] of Object.entries(roleInfo.Maintainer.questions))
      answers["Maintainer." + q] = options[0];
    s.save({
      ...p,
      answers,
      roles: [...p.roles, "Maintainer"],
      active: "Maintainer",
    });
    return createMaintainer(s, w, db);
  }
  const m = manage(key);
  const read = () => projection(w.governance());
  function hunter(k = "lin") {
    f.enter(k);
    s.switchRole("Hunter");
  }
  function send() {
    f.enter("studio");
    const d = {
      ...f.draft("request1", "discover-2"),
      title: "Restore focus in the menu",
      mode: "limited-competition",
      slots: 3,
    };
    w.save(d, 6);
    w.propose(d);
    return d;
  }
  function create() {
    const d = send();
    manage();
    const req = read().proposals.find((i) => i.source.id === d.issue);
    w.decide(command(req.proposal.id, "Granted", req.repo));
    f.enter("studio");
    return w.fund(d, 1, "confirmed");
  }
  function submit() {
    const r = create();
    hunter();
    f.act(r.id);
    w.submit(f.input(705));
    const a = w.memberships()[0].attempts[0];
    manage();
    return a;
  }
  function revise() {
    const a = submit();
    w.decide(command(a.id, "Changes requested", "repo-102"));
    hunter();
    w.submit({
      ...f.input(705),
      updatedFrom: a.revisionId,
      summary: "Restored focus and covered keyboard dismissal",
    });
    manage();
    return a;
  }
  return { ...f, m, manage, read, hunter, send, create, submit, revise };
}
export function command(
  target = "m4-r1",
  kind = "Accepted",
  repository = "repo-104",
) {
  return {
    target,
    kind,
    repository,
    summary: "Reviewed keyboard behavior",
    findings: "Cover escape and focus restoration",
    confirmed: true,
    compliant: true,
    version: 1,
  };
}
