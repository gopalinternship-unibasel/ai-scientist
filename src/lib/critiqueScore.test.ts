import { describe, expect, it } from "vitest";
import { critiqueScoreOutOf10 } from "./critiqueScore";

describe("critiqueScoreOutOf10", () => {
  it("keeps a score on the 1-10 scale", () => {
    expect(critiqueScoreOutOf10(7)).toBe(7);
    expect(critiqueScoreOutOf10(10)).toBe(10);
    expect(critiqueScoreOutOf10(1)).toBe(1);
  });
  it("reads a 100-point score as a percentage", () => {
    expect(critiqueScoreOutOf10(70)).toBe(7);
    expect(critiqueScoreOutOf10("85")).toBe(9);
    expect(critiqueScoreOutOf10(100)).toBe(10);
  });
  it("drops what is not a score", () => {
    expect(critiqueScoreOutOf10(undefined)).toBeNull();
    expect(critiqueScoreOutOf10(0)).toBeNull();
    expect(critiqueScoreOutOf10(250)).toBeNull();
    expect(critiqueScoreOutOf10("n/a")).toBeNull();
  });
});
