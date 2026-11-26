const SOURCE_NAMES = { s2: "Semantic Scholar", openalex: "OpenAlex", pubmed: "PubMed" } as const;

/** "also found in PubMed / Semantic Scholar" for a reference that several sources returned. */
export function alsoFoundInLabel(also?: ("s2" | "openalex" | "pubmed")[]): string | null {
  const names = (also ?? []).map((k) => SOURCE_NAMES[k]).filter(Boolean);
  return names.length > 0 ? `also found in ${names.join(" / ")}` : null;
}
