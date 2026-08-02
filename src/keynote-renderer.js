import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { buildAppleScript } from "./applescript.js";
import { isThemeAvailable, listInstalledThemes } from "./theme-registry.js";

const APPLESCRIPT_TIMEOUT_MS = 120_000;

// Test seam: allows test/keynote-renderer.test.js to substitute execFileSync
// without a real osascript/Keynote dependency (Node core module exports can't be mocked).
export const _internals = { execFileSync };

function assertMacOS() {
  if (process.platform !== "darwin") {
    throw new Error("Keynote rendering requires macOS with Apple Keynote installed.");
  }
}

export function renderKeynote(deck, options) {
  assertMacOS();

  if (!isThemeAvailable(deck.theme)) {
    const available = listInstalledThemes().join(", ");
    throw new Error(
      `Theme "${deck.theme}" not found. Keynote theme names are localized to your system ` +
      `language, so the default "White" may not exist. Run "keynote-agent list-themes" to see ` +
      `installed themes, then pass e.g. --theme "<name>". Available themes: ${available}`
    );
  }

  const outputPath = resolve(options.outputPath);
  const pdfPath = options.pdfPath ? resolve(options.pdfPath) : undefined;
  mkdirSync(dirname(outputPath), { recursive: true });
  if (pdfPath) mkdirSync(dirname(pdfPath), { recursive: true });

  const temporaryDirectory = mkdtempSync(join(tmpdir(), "keynote-agent-"));
  const scriptPath = join(temporaryDirectory, "render.applescript");
  const script = buildAppleScript(deck, { ...options, outputPath, pdfPath });

  try {
    writeFileSync(scriptPath, script, "utf8");
    try {
      _internals.execFileSync("osascript", [scriptPath], {
        stdio: ["ignore", "pipe", "pipe"],
        timeout: APPLESCRIPT_TIMEOUT_MS,
        killSignal: "SIGKILL"
      });
    } catch (error) {
      const stderrText = error.stderr?.toString().trim() || "";
      const message = stderrText
        ? `Keynote automation failed: ${stderrText}`
        : `Keynote automation failed (osascript exited with code ${error.status})`;
      throw new Error(message, { cause: error });
    }
  } finally {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }

  if (!existsSync(outputPath)) {
    throw new Error(`Keynote did not produce the expected output file: ${outputPath}`);
  }
  if (pdfPath && (!existsSync(pdfPath) || statSync(pdfPath).size === 0)) {
    throw new Error(`PDF export failed: expected file not found or empty at ${pdfPath}`);
  }
}
