import { describe, it, expect } from "vitest";
import { shouldKeepPolling, type PollState } from "./runPolling";

const base: PollState = { status: "done", hasCritique: true, progress: null, chainLoaded: true, chainActive: false };
const NOW = Date.parse("2026-11-26T12:00:00Z");

describe("shouldKeepPolling", () => {
  it("keeps polling while the run is in flight", () => {
    for (const status of ["pending", "qc", "plan"] as const) {
      expect(shouldKeepPolling({ ...base, status, hasCritique: false })).toBe(true);
    }
  });

  it("stops when the run is done with its review, or failed", () => {
    expect(shouldKeepPolling(base)).toBe(false);
    expect(shouldKeepPolling({ ...base, status: "failed", hasCritique: false })).toBe(false);
  });

  it("keeps polling while the review is still being written, and stops when it ended or timed out", () => {
    const running = { stage: "critique", at: "2026-11-26T11:59:00Z" };
    expect(shouldKeepPolling({ ...base, hasCritique: false, progress: running }, NOW)).toBe(true);
    expect(shouldKeepPolling({ ...base, hasCritique: false, progress: { stage: "complete", at: running.at } }, NOW)).toBe(false);
    expect(shouldKeepPolling({ ...base, hasCritique: false, progress: { stage: "critique", at: "2026-11-26T11:50:00Z" } }, NOW)).toBe(false);
    expect(shouldKeepPolling({ ...base, hasCritique: false, progress: null }, NOW)).toBe(false);
  });

  it("keeps polling while the version list is missing or another version is running", () => {
    expect(shouldKeepPolling({ ...base, chainLoaded: false })).toBe(true);
    expect(shouldKeepPolling({ ...base, chainActive: true })).toBe(true);
  });
});
