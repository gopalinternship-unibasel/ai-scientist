import { describe, it, expect, vi, afterEach } from "vitest";

// A signed-in user opening someone else's share link needs the share token
// header AND their own JWT (QA round 2: signed-in viewers got "Run not found").
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: { access_token: "user-jwt" } } }) } },
}));
vi.mock("./owner", () => ({ getOwnerToken: () => "owner-tok" }));

import { createScopedClient } from "./supabaseScoped";

function stubFetch() {
  const calls: Headers[] = [];
  vi.stubGlobal("fetch", vi.fn(async (_url: unknown, init?: RequestInit) => {
    calls.push(new Headers(init?.headers));
    return new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } });
  }));
  return calls;
}

describe("createScopedClient", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sends the share token and the signed-in user's JWT", async () => {
    const calls = stubFetch();
    const c = createScopedClient({ shareToken: "share-tok", asSignedInUser: true });
    await c.from("runs").select("id").eq("id", "00000000-0000-0000-0000-000000000000");
    expect(calls[0].get("x-share-token")).toBe("share-tok");
    expect(calls[0].get("x-owner-token")).toBe("owner-tok");
    expect(calls[0].get("Authorization")).toBe("Bearer user-jwt");
  });

  it("sends the share token with the anon key for signed-out viewers", async () => {
    const calls = stubFetch();
    const c = createScopedClient({ shareToken: "share-tok" });
    await c.from("runs").select("id");
    expect(calls[0].get("x-share-token")).toBe("share-tok");
    expect(calls[0].get("Authorization")).not.toBe("Bearer user-jwt");
  });

  it("reuses one client per share token and sign-in state instead of creating a new auth instance each time", () => {
    const a = createScopedClient({ shareToken: "same" });
    expect(createScopedClient({ shareToken: "same" })).toBe(a);
    expect(createScopedClient({ shareToken: "other" })).not.toBe(a);
    expect(createScopedClient({ shareToken: "same", asSignedInUser: true })).not.toBe(a);
    expect(createScopedClient()).toBe(createScopedClient({ shareToken: null }));
  });

  it("logs no 'Multiple GoTrueClient instances' warning next to the main client", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://placeholder.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "placeholder-key");
    vi.resetModules();
    const { createClient } = await import("@supabase/supabase-js");
    const { createScopedClient: fresh } = await import("./supabaseScoped");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      // The main client keeps the default auth storage key; the scoped
      // clients must not create a second auth instance with it.
      createClient("https://placeholder.supabase.co", "placeholder-key");
      fresh();
      fresh({ shareToken: "a" });
      fresh({ shareToken: "b" });
      fresh({ asSignedInUser: true });
      const text = warn.mock.calls.map((c) => c.join(" ")).join(" | ");
      expect(text).not.toContain("Multiple GoTrueClient");
      expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
      vi.unstubAllEnvs();
    }
  });
});
