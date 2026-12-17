import { fixture } from "./hunter-fixture.mjs";
import {
  learningKey,
  replay,
} from "../src/services/providers/mock-learning.ts";
export function practiceHistory(
  count = 101,
  at = Date.UTC(2025, 11, 31, 23, 59, 59),
) {
  const f = fixture("lin"),
    owner = "demo-lin",
    id = "practice-1";
  const raw = JSON.stringify(
    Array.from({ length: count }, (_, i) => ({
      owner,
      ref: owner + "-event-" + (i + 1),
      version: 1,
      at: at + i * 1000,
      action: i
        ? {
            type: "submit",
            id,
            response: {
              notes: "private sentinel",
              sample: "",
              checked: true,
              url: "",
              choice: "a",
            },
          }
        : { type: "start", id },
    })),
  );
  replay(owner, raw);
  f.db.setItem(learningKey(owner), raw);
  return f;
}
import { team, send } from "./company-fixture.mjs";
import { createAdmin } from "../src/services/providers/mock-admin.ts";
import { reasons } from "../src/features/admin/controls.ts";
import { createNotifications } from "../src/services/providers/mock-notifications.ts";
export function inboxFixture() {
  const f = team(true);
  const company = f.service;
  company.read();
  const id = company.apply(send).threads[0].id;
  const admin = createAdmin(f.db, true, () => Date.UTC(2026, 11, 16, 13));
  admin.begin("finance");
  admin.challenge("pass");
  admin.confirm(
    "settlements",
    "SET-901",
    admin.read("settlements", "SET-901").stamp,
    reasons[0],
    true,
  );
  f.s.start("lin");
  const load = () =>
    createNotifications(f.db, f.s, true, () => Date.UTC(2026, 11, 17));
  return { ...f, load, id, admin };
}
