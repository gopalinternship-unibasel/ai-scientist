import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { LiteratureQCCard } from "./LiteratureQCCard";
import { alsoFoundInLabel } from "@/lib/alsoFound";
import { readableRationale } from "@/lib/rationale";

describe("LiteratureQCCard rationale", () => {
  it("does not show 'Candidate N' from rationales saved before the server scrub (run b1cd3e59)", () => {
    const old = "Candidate 0 studies NAD metabolism in protein aggregation, Candidate 1 focuses on neuronal differentiation.";
    expect(readableRationale(old)).toBe("one of the retrieved papers studies NAD metabolism in protein aggregation, one of the retrieved papers focuses on neuronal differentiation.");
    const { container } = render(<LiteratureQCCard qc={{ signal: "not_found", rationale: old, references: [] }} />);
    expect(container.textContent).not.toMatch(/Candidate \d/);
  });

  it("leaves ordinary rationales alone", () => {
    expect(readableRationale("The thyroid cancer guideline covers the same intervention.")).toBe("The thyroid cancer guideline covers the same intervention.");
  });
});

describe("LiteratureQCCard merged references", () => {
  it("names the other sources that found a merged reference", () => {
    expect(alsoFoundInLabel(["pubmed", "s2"])).toBe("also found in PubMed / Semantic Scholar");
    expect(alsoFoundInLabel([])).toBeNull();
    expect(alsoFoundInLabel(undefined)).toBeNull();
    const qc = {
      signal: "similar" as const,
      rationale: "Related work exists.",
      references: [
        { title: "Merged paper", source: "openalex" as const, also_found_in: ["pubmed" as const, "s2" as const] },
        { title: "Single-source paper", source: "s2" as const },
      ],
    };
    const { getAllByTestId } = render(<LiteratureQCCard qc={qc} />);
    const lines = getAllByTestId("also-found-in");
    expect(lines).toHaveLength(1);
    expect(lines[0].textContent).toBe("also found in PubMed / Semantic Scholar");
  });
});
