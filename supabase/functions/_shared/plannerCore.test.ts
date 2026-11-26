import { assert, assertEquals, assertStringIncludes } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { buildPlannerSystemPrompt, buildPlannerUserMessage, planSchema } from "./plannerCore.ts";
import { screenSafety } from "./safety.ts";

const refs = [{ title: "Trehalose cryopreservation of cells", year: 2015, url: "https://doi.org/10.1/abc" }];

Deno.test("the planner is asked to give each supported protocol step its reference number", () => {
  const system = buildPlannerSystemPrompt({
    safetyFlags: screenSafety("trehalose in HeLa cells"), houseRules: [], feedbackHints: [], domain: null, hypothesis: "trehalose in HeLa cells",
  });
  assertStringIncludes(system, "put its number in the source field of every protocol step");
  assertStringIncludes(system, "do not invent support");
  const user = buildPlannerUserMessage({ hypothesis: "h", references: refs });
  assertStringIncludes(user, "[1] Trehalose cryopreservation of cells (2015)");
  assertStringIncludes(user, "set that step's source to its number");
});

Deno.test("without retrieved papers the user message carries no citation instruction", () => {
  const user = buildPlannerUserMessage({ hypothesis: "h", references: [] });
  assert(!user.includes("source"));
  assertEquals(user, "HYPOTHESIS:\nh\n\nProduce the full experiment plan.");
});

Deno.test("the output schema still has an optional protocol source", () => {
  const step = planSchema.properties.protocol.items.properties as Record<string, unknown>;
  assert("source" in step);
  assert(!(planSchema.properties.protocol.items as { required: readonly string[] }).required.includes("source"));
});
