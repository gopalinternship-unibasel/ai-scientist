import { describe, it, expect, vi } from "vitest";
import { ensureShareToken, isAnonymousOwner, type ShareDeps } from "./shareLink";

const deps = (over: Partial<ShareDeps> = {}): ShareDeps => ({
  signedIn: false,
  writeToken: vi.fn(async () => ({ error: null })),
  rpc: vi.fn(async () => ({ data: "rpc-token", error: null })),
  newToken: () => "new-token",
  ...over,
});

describe("ensureShareToken", () => {
  it("reuses a token the run already has without calling the database", async () => {
    const d = deps();
    expect(await ensureShareToken({ id: "r1", share_token: "old" }, d)).toBe("old");
    expect(d.rpc).not.toHaveBeenCalled();
    expect(d.writeToken).not.toHaveBeenCalled();
  });

  it("asks the database function for an anonymous owner", async () => {
    const d = deps();
    expect(await ensureShareToken({ id: "r1", share_token: null }, d)).toBe("rpc-token");
    expect(d.rpc).toHaveBeenCalledWith("r1");
    expect(d.writeToken).not.toHaveBeenCalled();
  });

  it("returns null when the function says no (not the owner) or fails", async () => {
    expect(await ensureShareToken({ id: "r1", share_token: null }, deps({ rpc: async () => ({ data: null, error: null }) }))).toBeNull();
    expect(await ensureShareToken({ id: "r1", share_token: null }, deps({ rpc: async () => ({ data: null, error: { message: "boom" } }) }))).toBeNull();
  });

  it("keeps the signed-in path: writes a new token to the run", async () => {
    const d = deps({ signedIn: true });
    expect(await ensureShareToken({ id: "r1", share_token: null }, d)).toBe("new-token");
    expect(d.writeToken).toHaveBeenCalledWith("r1", "new-token");
    expect(d.rpc).not.toHaveBeenCalled();
  });

  it("signed-in write failure gives null", async () => {
    const d = deps({ signedIn: true, writeToken: async () => ({ error: { message: "denied" } }) });
    expect(await ensureShareToken({ id: "r1", share_token: null }, d)).toBeNull();
  });
});

describe("isAnonymousOwner", () => {
  it("is true only for a signed-out viewer without a share link on a run no account owns", () => {
    expect(isAnonymousOwner({ signedIn: false, shareToken: null, ownerUserId: null })).toBe(true);
    expect(isAnonymousOwner({ signedIn: true, shareToken: null, ownerUserId: null })).toBe(false);
    expect(isAnonymousOwner({ signedIn: false, shareToken: "t", ownerUserId: null })).toBe(false);
    expect(isAnonymousOwner({ signedIn: false, shareToken: null, ownerUserId: "u1" })).toBe(false);
  });
});
