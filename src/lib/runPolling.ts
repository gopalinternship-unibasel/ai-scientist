// When the run page can stop polling. It polled every 3 s for as long as the
// page stayed open, also after the run was done or failed.
import { critiqueStillRunning } from "./critiqueStatus";

export interface PollState {
  status: "pending" | "qc" | "plan" | "done" | "failed";
  /** The run already has its independent review. */
  hasCritique: boolean;
  progress?: { stage?: string; at?: string } | null;
  /** The version list was loaded for this run and status. */
  chainLoaded: boolean;
  /** Another version of the chain is still being generated. */
  chainActive: boolean;
}

export function shouldKeepPolling(s: PollState, now = Date.now()): boolean {
  if (s.status === "pending" || s.status === "qc" || s.status === "plan") return true;
  // The version list is still to be loaded, or another version is still running.
  if (!s.chainLoaded || s.chainActive) return true;
  // The review runs after the plan is saved and ends with stage "complete".
  if (s.status === "done" && !s.hasCritique && s.progress?.stage && s.progress.stage !== "complete") {
    return critiqueStillRunning(s.progress, now);
  }
  return false;
}
