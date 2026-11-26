// Creating a run's share link.
// - A signed-in owner writes share_token directly (the one runs column the
//   database lets an account write; migration 20261109200000).
// - An anonymous owner calls create_share_link (migration 20261126100000), which
//   checks the x-owner-token header the scoped client sends and returns the link's
//   token; no other write access to runs is needed.
export interface ShareDeps {
  signedIn: boolean;
  /** Signed-in path: update runs.share_token for this run. */
  writeToken: (runId: string, token: string) => PromiseLike<{ error: unknown }>;
  /** Anonymous path: the create_share_link function. */
  rpc: (runId: string) => PromiseLike<{ data: string | null; error: unknown }>;
  /** Source of a new token for the signed-in path. */
  newToken?: () => string;
}

/** The run's share token (existing or new), or null when it could not be created. */
export async function ensureShareToken(
  run: { id: string; share_token: string | null },
  deps: ShareDeps,
): Promise<string | null> {
  if (run.share_token) return run.share_token;
  if (deps.signedIn) {
    const token = (deps.newToken ?? (() => crypto.randomUUID().replace(/-/g, "")))();
    const { error } = await deps.writeToken(run.id, token);
    return error ? null : token;
  }
  const { data, error } = await deps.rpc(run.id);
  return !error && typeof data === "string" && data.length > 0 ? data : null;
}

/**
 * Whether the viewer is the run's anonymous owner: not signed in, no share
 * link in the address, and the run has no account owner. (Without a share
 * token the database only showed them the run because their browser's owner
 * token matches.)
 */
export function isAnonymousOwner(opts: { signedIn: boolean; shareToken: string | null; ownerUserId: string | null }): boolean {
  return !opts.signedIn && !opts.shareToken && opts.ownerUserId === null;
}
