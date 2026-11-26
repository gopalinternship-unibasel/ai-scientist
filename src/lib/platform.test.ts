import { describe, it, expect } from "vitest";
import { isApplePlatform, submitShortcutLabel } from "./platform";

describe("submitShortcutLabel", () => {
  it("shows Command on Apple platforms", () => {
    expect(submitShortcutLabel({ platform: "MacIntel" })).toBe("⌘ + Enter");
    expect(submitShortcutLabel({ userAgentData: { platform: "macOS" } })).toBe("⌘ + Enter");
    expect(submitShortcutLabel({ platform: "iPhone" })).toBe("⌘ + Enter");
  });

  it("shows Ctrl elsewhere", () => {
    expect(submitShortcutLabel({ platform: "Win32" })).toBe("Ctrl + Enter");
    expect(submitShortcutLabel({ userAgentData: { platform: "Windows" }, platform: "Win32" })).toBe("Ctrl + Enter");
    expect(submitShortcutLabel({ platform: "Linux x86_64" })).toBe("Ctrl + Enter");
    expect(isApplePlatform({})).toBe(false);
  });
});
