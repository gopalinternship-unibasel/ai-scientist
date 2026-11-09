import { describe, it, expect } from "vitest";
import { googleSignInAvailable } from "./authOptions";

// QA round 1: "Continue with Google" led to the app's 404 page off the original platform
// hosting (/~oauth/initiate exists only there).
describe("googleSignInAvailable", () => {
  it("is off unless the build says it runs on the original hosting", () => {
    expect(googleSignInAvailable({})).toBe(false);
    expect(googleSignInAvailable({ VITE_HOSTED_OAUTH: "false" })).toBe(false);
    expect(googleSignInAvailable({ VITE_HOSTED_OAUTH: "true" })).toBe(true);
  });
});
