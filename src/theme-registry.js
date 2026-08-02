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

  // `tell application "Keynote" to get ...` does not reliably auto-launch Keynote when it
  // isn't already running (it can fail with "application isn't running"), unlike the render
  // script in applescript.js, which explicitly calls `activate` first. Do the same here so
  // theme lookups work whether or not Keynote happens to be open already.
  const script = 'tell application "Keynote"\n  activate\n  return name of every theme\nend tell';

  try {
    const output = _internals.execFileSync("osascript", ["-e", script], {
      encoding: "utf8",
      timeout: 15_000,
      stdio: ["ignore", "pipe", "pipe"]
    });

    cachedThemes = output
      .split(",")
      .map((theme) => theme.trim())
      .filter((theme) => theme.length > 0);

    return cachedThemes;
  } catch (error) {
    const stderrText = error.stderr?.toString().trim() || error.message;
    throw new Error(`Failed to query installed Keynote themes: ${stderrText}`, { cause: error });
  }
}

export function isThemeAvailable(themeName) {
  return listInstalledThemes().includes(themeName);
}
