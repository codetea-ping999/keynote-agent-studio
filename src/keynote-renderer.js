import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { buildAppleScript } from "./applescript.js";

function assertMacOS() {
  if (process.platform !== "darwin") {
    throw new Error("Keynote rendering requires macOS with Apple Keynote installed.");
  }
}

export function renderKeynote(deck, options) {
  assertMacOS();
  const outputPath = resolve(options.outputPath);
  const pdfPath = options.pdfPath ? resolve(options.pdfPath) : undefined;
  mkdirSync(dirname(outputPath), { recursive: true });
  if (pdfPath) mkdirSync(dirname(pdfPath), { recursive: true });

  const temporaryDirectory = mkdtempSync(join(tmpdir(), "keynote-agent-"));
  const scriptPath = join(temporaryDirectory, "render.applescript");
  const script = buildAppleScript(deck, { ...options, outputPath, pdfPath });

  try {
    writeFileSync(scriptPath, script, "utf8");
    execFileSync("osascript", [scriptPath], { stdio: "inherit" });
  } finally {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
}
