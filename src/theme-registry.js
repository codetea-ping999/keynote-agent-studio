import { execFileSync } from "node:child_process";

// Test seam: allows test/theme-registry.test.js to substitute execFileSync
// without a real osascript/Keynote dependency (Node core module exports can't be mocked).
export const _internals = { execFileSync };

let cachedThemes = null;

export function resetThemeCache() {
  cachedThemes = null;
}

export function listInstalledThemes() {
  if (cachedThemes !== null) {
    return cachedThemes;
  }

  try {
    const output = _internals.execFileSync("osascript", [
      "-e",
      'tell application "Keynote" to get name of every theme'
    ], {
      encoding: "utf8",
      timeout: 10_000,
      stdio: ["ignore", "pipe", "pipe"]
    });

    cachedThemes = output
      .split(",")
      .map((theme) => theme.trim())
      .filter((theme) => theme.length > 0);

    return cachedThemes;
  } catch (error) {
    return ["White"];
  }
}

export function isThemeAvailable(themeName) {
  return listInstalledThemes().includes(themeName);
}
