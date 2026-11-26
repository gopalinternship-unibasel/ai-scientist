/**
 * The reviewer score as the page and the PDF show it, out of 10. Mirrors normalizeCritiqueScore in
 * supabase/functions/_shared/critiqueGuards.ts, so plans saved before that fix (run f0d84213 has
 * 70) also read "7/10". Returns null when there is no usable score.
 */
export function critiqueScoreOutOf10(value: unknown): number | null {
  const n = typeof value === "string" ? Number(value.trim()) : typeof value === "number" ? value : NaN;
  if (!Number.isFinite(n) || n <= 0 || n > 100) return null;
  const tenPoint = n > 10 ? n / 10 : n;
  return Math.min(10, Math.max(1, Math.round(tenPoint)));
}
