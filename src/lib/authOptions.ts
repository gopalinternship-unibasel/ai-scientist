// "Continue with Google" goes through the original host's OAuth broker, which
// only exists on a originally hosted site (the page navigates to
// /~oauth/initiate on the same origin). Anywhere else, the self-hosted stack
// included, that route is the app's 404 page, so the button is shown only
// when the build says it runs on the original hosting (VITE_HOSTED_OAUTH=true).
export const googleSignInAvailable = (env: Record<string, unknown> = import.meta.env): boolean =>
  env.VITE_HOSTED_OAUTH === "true";
