import assert from "node:assert/strict";
import { test } from "node:test";
import { handleImport } from "../app/api/import-action/handler";
import { maxImportLength } from "../lib/action-import";

const ledExample = '“The city council approved a $2M investment to convert all street lighting to LED by 2027. The energy department estimates this will cut approximately 9,500 tons of CO2 per year once fully deployed. The project is currently in the planning phase.”';
const ledFields = {
  title: "LED street lighting conversion",
  sector: "energy",
  annualReduction: 9500,
  status: "planned",
  startYear: null,
  startYearEvidence: null,
};
const genericFailure = { error: "Couldn’t extract an action. Try again or enter it manually." };

function request(source: string) {
  return new Request("http://localhost/api/import-action", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source }),
  });
}

function providerOutput(text: string) {
  return Response.json({
    status: "completed",
    output: [{ type: "message", role: "assistant", content: [{ type: "output_text", text }] }],
  });
}

const providerWith = (fields: unknown): typeof fetch => async () => providerOutput(JSON.stringify(fields));

test("the OEF LED import uses the real provider contract and flags the example-specific year", async () => {
  const response = await handleImport(request(ledExample), "test-key", async (url, init) => {
    assert.equal(url, "https://api.openai.com/v1/responses");
    assert.equal(init?.method, "POST");
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer test-key");
    assert.ok(init?.signal instanceof AbortSignal);
    const body = JSON.parse(String(init?.body));
    assert.match(body.instructions, /source material only/);
    assert.deepEqual(body.input, [{ role: "user", content: ledExample }]);
    assert.equal(body.store, false);
    assert.equal(body.text.format.strict, true);
    return providerOutput(JSON.stringify(ledFields));
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    draft: {
      title: "LED street lighting conversion",
      sector: "energy",
      annualReduction: 9500,
      status: "planned",
      startYear: 2027,
      startYearInferred: true,
    },
  });
});

test("missing estimates stay null and deadlines outside the supplied example do not become start years", async () => {
  const source = "The city plans to install LEDs by 2027.";
  const response = await handleImport(request(source), "test-key", providerWith({
    ...ledFields,
    annualReduction: null,
    startYear: 2027,
    startYearEvidence: "by 2027",
  }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    draft: {
      title: "LED street lighting conversion",
      sector: "energy",
      annualReduction: null,
      status: "planned",
      startYear: null,
      startYearInferred: false,
    },
  });
});

test("only a supported explicit start year survives an ordinary import", async () => {
  const fields = { ...ledFields, startYear: 2028, startYearEvidence: "starts in 2028" };
  const explicit = await handleImport(request("The LED work starts in 2028."), "test-key", providerWith(fields));
  const unsupported = await handleImport(request("All lights must be replaced by 2028."), "test-key", providerWith(fields));
  assert.equal((await explicit.json()).draft.startYear, 2028);
  assert.equal((await unsupported.json()).draft.startYear, null);
});

test("malformed provider output returns a generic error", async () => {
  for (const provider of [
    async () => providerOutput("{bad json"),
    providerWith({ ...ledFields, annualReduction: "9500" }),
    providerWith({ ...ledFields, annualReduction: -1 }),
    providerWith({ ...ledFields, sector: "lighting" }),
    providerWith({ ...ledFields, startYear: 2027.5 }),
    providerWith({ title: "Incomplete payload" }),
  ]) {
    const response = await handleImport(request(ledExample), "test-key", provider);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), genericFailure);
  }
});

test("provider errors and exceptions never expose provider details", async () => {
  for (const provider of [
    async () => Response.json({ error: "private provider error" }, { status: 429 }),
    async () => { throw new Error("private network exception"); },
  ]) {
    const response = await handleImport(request(ledExample), "test-key", provider);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), genericFailure);
  }
});

test("no provider call for blank or oversized input or a missing key", async () => {
  let calls = 0;
  const provider: typeof fetch = async () => {
    calls++;
    return providerOutput(JSON.stringify(ledFields));
  };
  assert.equal((await handleImport(request("   "), "test-key", provider)).status, 400);
  assert.equal((await handleImport(request("a".repeat(maxImportLength + 1)), "test-key", provider)).status, 400);
  assert.equal((await handleImport(request("a".repeat(maxImportLength * 10)), "test-key", provider)).status, 400);
  assert.equal((await handleImport(request(ledExample), undefined, provider)).status, 503);
  assert.equal(calls, 0);
});
