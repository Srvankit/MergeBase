import { test } from "node:test";
import assert from "node:assert/strict";
import { projectEvents, stepPath } from "../src/features/hunter/plot.ts";
import { workflow } from "../src/features/landing/content.ts";
test("An empty ledger draws no line or zero event", () =>
  assert.equal(stepPath(projectEvents([], 0, 100)), ""));
test("Cumulative geometry preserves same-time events and integer ledger values", () => {
  const series = [
    { p: { at: 15 }, total: 125 },
    { p: { at: 15 }, total: 250 },
    { p: { at: 20 }, total: 500 },
  ];
  const points = projectEvents(series, 10, 20);
  assert.equal(stepPath(points), "M0 100 H50V75 H50V50 H100V0 H100");
  assert.deepEqual(
    points.map(({ total }) => total),
    [125, 250, 500],
  );
  assert.equal("x" in series[0], false);
});
test("A zero fee at a single instant stays on the baseline", () =>
  assert.equal(
    stepPath(projectEvents([{ p: { at: 8 }, total: 0 }], 8, 8)),
    "M0 100 H100V100 H100",
  ));
test("The sample keeps review, revision, winner and settlement checkpoints independent", () => {
  assert.deepEqual(
    workflow.slice(-6).map(([title]) => title),
    ["Review", "Revise", "Accept", "Resolve winner", "Authorize", "Payout"],
  );
  assert.match(workflow.at(-3)[1], /independent/i);
  assert.match(workflow.at(-2)[1], /no completed payout/);
});
