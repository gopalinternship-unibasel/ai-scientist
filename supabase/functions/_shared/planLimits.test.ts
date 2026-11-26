// Budget limits: "under / below / less than $X" is strict (a plan of exactly $X
// does not meet it), "or less / at most / maximum / no more than" include $X.
import { assert, assertEquals, assertFalse } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  exceedsCap, hypothesisBudgetLimit, isStrictLimit, parseRefinementConstraints, verifyPlan,
} from "./planGuards.ts";

const read = (text: string) => parseRefinementConstraints(text);

Deno.test("limits: under, below and less than are read as strict", () => {
  for (const text of [
    "Keep the total budget under $3,000.",
    "Keep the total budget below $3,000.",
    "The budget must be less than $3,000.",
    "Keep the total budget lower than $3,000.",
    "Stay under $3,000 in total.",
  ]) {
    assertEquals(read(text), { max_budget_usd: 3000, max_budget_strict: true }, text);
  }
});

Deno.test("limits: or less, at most, maximum, no more than, up to and within include the figure", () => {
  for (const text of [
    "The budget should be $3,000 or less.",
    "Spend at most $3,000.",
    "Total budget: $3,000 maximum.",
    "Maximum budget of $3,000.",
    "No more than $3,000 in total, please.",
    "Keep the budget up to $3,000.",
    "Stay within $3,000.",
    "The budget must not exceed $3,000.",
    "Budget of $3,000 or under.",
  ]) {
    assertEquals(read(text), { max_budget_usd: 3000 }, text);
  }
});

Deno.test("limits: isStrictLimit looks only at the wording of the limit", () => {
  assert(isStrictLimit("under $3,000"));
  assert(isStrictLimit("less than 3000 usd"));
  assertFalse(isStrictLimit("$3,000 or less"));
  assertFalse(isStrictLimit("$3,000 or below"));
  assertFalse(isStrictLimit("at most $3,000"));
  assertFalse(isStrictLimit("no more than $3,000"));
});

Deno.test("limits: a strict cap is broken by the figure itself, an inclusive one only past the 1% allowance", () => {
  assertEquals(exceedsCap(3000, 3000, true), true);
  assertEquals(exceedsCap(2999, 3000, true), false);
  assertEquals(exceedsCap(3000, 3000, false), false);
  assertEquals(exceedsCap(3029, 3000, false), false);
  assertEquals(exceedsCap(3031, 3000, false), true);
});

Deno.test("limits: hypothesis caps carry the same distinction, and an item's price is not a cap", () => {
  assertEquals(hypothesisBudgetLimit("A screen with a total budget under $5,000 will find hits."), { usd: 5000, strict: true });
  assertEquals(hypothesisBudgetLimit("A screen on a $5,000 budget will find hits."), { usd: 5000, strict: false });
  assertEquals(hypothesisBudgetLimit("The test cuts the cost to under $5 per test."), undefined);
  assertEquals(read("Use an antibody under $300."), {});
});

const plan = (total: number) => ({ budget: { currency: "USD", line_items: [{ category: "Labour", amount_usd: total }], total_usd: total } });
const ctx = (refinementInstruction: string) => ({ hypothesis: "Metformin lowers glucose output in HepG2 cells.", references: [], refinementInstruction, fresh: true });
const kinds = (p: unknown, c: ReturnType<typeof ctx>) => verifyPlan(p, c).verification.issues.map((i) => i.kind);

Deno.test("limits: a plan of exactly the figure fails 'under' and passes 'or less'", () => {
  assertEquals(kinds(plan(3000), ctx("Keep the total budget under $3,000.")), ["refinement_budget_not_met"]);
  assertEquals(kinds(plan(2999), ctx("Keep the total budget under $3,000.")).includes("refinement_budget_not_met"), false);
  assertEquals(kinds(plan(3000), ctx("Keep the total budget at $3,000 or less.")).includes("refinement_budget_not_met"), false);
  assertEquals(kinds(plan(3000), ctx("Keep the total budget at most $3,000.")).includes("refinement_budget_not_met"), false);
  assertEquals(kinds(plan(3200), ctx("Keep the total budget at most $3,000.")).includes("refinement_budget_not_met"), true);
});

Deno.test("limits: the same holds for a cap in the hypothesis", () => {
  const under = { hypothesis: "Metformin lowers glucose output in HepG2 cells. Total budget under $3,000.", references: [] };
  const atMost = { hypothesis: "Metformin lowers glucose output in HepG2 cells. Total budget of at most $3,000.", references: [] };
  assertEquals(verifyPlan(plan(3000), under).verification.issues.map((i) => i.kind).includes("budget_cap_not_met"), true);
  assertEquals(verifyPlan(plan(3000), atMost).verification.issues.map((i) => i.kind).includes("budget_cap_not_met"), false);
});

Deno.test("limits: a strict cap is remembered for later refinements", () => {
  const v2 = verifyPlan(plan(2900), ctx("Keep the total budget under $3,000.")).plan;
  assertEquals(v2.verification?.refinement, { max_budget_usd: 3000, max_budget_strict: true });
});
