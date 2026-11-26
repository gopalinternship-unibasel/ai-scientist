// The key shown in the "to generate" hint: Command on Apple devices, Ctrl elsewhere.
// (The handler accepts both, so either works on every platform.)
interface NavigatorLike {
  platform?: string;
  userAgent?: string;
  userAgentData?: { platform?: string };
}

export function isApplePlatform(nav: NavigatorLike | undefined = typeof navigator === "undefined" ? undefined : navigator): boolean {
  const p = nav?.userAgentData?.platform || nav?.platform || nav?.userAgent || "";
  return /mac|iphone|ipad|ipod/i.test(p);
}

export function submitShortcutLabel(nav?: NavigatorLike): string {
  return isApplePlatform(nav) ? "⌘ + Enter" : "Ctrl + Enter";
}
