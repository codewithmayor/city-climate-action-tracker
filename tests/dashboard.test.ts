import assert from "node:assert/strict";
import { test } from "node:test";
import { summarizePlan } from "../lib/dashboard";
import { greenville } from "../lib/greenville";

const additionalAction = {
  ...greenville.actions[0],
  title: "Additional reduction",
  annualReduction: 372000,
};

test("Greenville starts with the brief's annual estimates and target gap", () => {
  assert.equal(greenville.actions.length, 6);
  const plan = summarizePlan(greenville, greenville.actions);
  assert.equal(plan.listed, 128000);
  assert.equal(plan.listedPercent, 25.6);
  assert.equal(plan.completed, 8000);
  assert.equal(plan.eligible, 128000);
  assert.equal(plan.gap, 372000);
  assert.equal(plan.onTrack, false);
  assert.deepEqual(Object.fromEntries(plan.bySector), {
    transport: 42000,
    energy: 45000,
    buildings: 18000,
    waste: 8000,
    "land use": 15000,
  });
});

test("an action after the target year counts toward listed estimates only", () => {
  const futureAction = { ...additionalAction, startYear: greenville.targetYear + 1 };
  const plan = summarizePlan(greenville, [...greenville.actions, futureAction]);
  assert.equal(plan.listed, 500000);
  assert.equal(plan.listedPercent, 100);
  assert.equal(plan.eligible, 128000);
  assert.equal(plan.gap, 372000);
  assert.equal(plan.onTrack, false);
});

test("an action starting in the target year makes exact coverage on track", () => {
  const eligibleAction = { ...additionalAction, startYear: greenville.targetYear };
  const plan = summarizePlan(greenville, [...greenville.actions, eligibleAction]);
  assert.equal(plan.eligible, 500000);
  assert.equal(plan.gap, 0);
  assert.equal(plan.onTrack, true);
});

test("decimal estimates can exactly cover a decimal baseline", () => {
  const plan = summarizePlan({ baselineEmissions: 0.8, targetYear: 2035 }, [
    { ...additionalAction, annualReduction: 0.7 },
    { ...additionalAction, annualReduction: 0.1 },
  ]);
  assert.equal(plan.eligible, 0.8);
  assert.equal(plan.gap, 0);
  assert.equal(plan.onTrack, true);
});
