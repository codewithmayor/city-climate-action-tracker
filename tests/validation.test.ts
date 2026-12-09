import assert from "node:assert/strict";
import { test } from "node:test";
import { validateAction, validateSettings } from "../lib/validation";

const settings = { baselineEmissions: "500000", targetYear: "2035" };
const action = {
  title: "LED street lighting conversion",
  sector: "energy",
  annualReduction: "9500",
  status: "planned",
  startYear: "2027",
};

test("settings reject blank, nonfinite, or nonpositive baselines and invalid years", () => {
  for (const baselineEmissions of [null, "", " ", "NaN", "1e309", "0", "-1", "0x10"]) {
    assert.ok("error" in validateSettings({ ...settings, baselineEmissions }), String(baselineEmissions));
  }
  for (const targetYear of [null, "", "2030.5", "not a year", "Infinity"]) {
    assert.ok("error" in validateSettings({ ...settings, targetYear }), String(targetYear));
  }
  assert.deepEqual(validateSettings(settings), { value: { baselineEmissions: 500000, targetYear: 2035 } });
});

test("action validation accepts explicit zero but rejects invalid numbers, enums, and titles", () => {
  for (const overrides of [
    { annualReduction: "" },
    { annualReduction: "-1" },
    { annualReduction: "1e309" },
    { startYear: " " },
    { startYear: "2027.5" },
    { sector: "water" },
    { status: "started" },
    { title: " " },
  ]) {
    assert.ok("error" in validateAction({ ...action, ...overrides }), JSON.stringify(overrides));
  }
  assert.deepEqual(validateAction({ ...action, annualReduction: "0" }), {
    value: { ...action, annualReduction: 0, startYear: 2027 },
  });
});
